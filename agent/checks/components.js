const fs = require('fs');
const path = require('path');
const { runShellCommand } = require('../exec');

function toWords(value) {
  return String(value)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function pascalCase(value) {
  return toWords(value)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`)
    .join('');
}

function dashCase(value) {
  return toWords(value)
    .map((word) => word.toLowerCase())
    .join('-');
}

function renderTemplate(template, name) {
  return template
    .replace(/\{\{pascalCase name\}\}/g, pascalCase(name))
    .replace(/\{\{dashCase name\}\}/g, dashCase(name));
}

function componentTargetFromOptions(config, options) {
  const componentConfig = config.components || {};
  const name = options.component || componentConfig.name;

  if (!name) {
    return null;
  }

  return {
    name,
    path: options.componentPath || componentConfig.path || componentConfig.rootDir || 'src/components',
    requireMsw: Boolean(options.requireMsw || componentConfig.requireMsw),
  };
}

function getTargets(config, options = {}) {
  const explicitTarget = componentTargetFromOptions(config, options);
  if (explicitTarget) {
    return [explicitTarget];
  }

  const componentConfig = config.components || {};
  return Array.isArray(componentConfig.targets) ? componentConfig.targets : [];
}

function componentFiles(target) {
  const name = pascalCase(target.name);
  const componentDir = path.join(target.path || 'src/components', name);
  const files = [
    `${name}.tsx`,
    `${name}.test.tsx`,
    `${name}.stories.tsx`,
    'index.ts',
  ];

  if (target.requireMsw) {
    files.push(`${name}.handlers.ts`);
  }

  return {
    name,
    componentDir,
    files,
  };
}

function writeFileIfMissing(filePath, content, force) {
  if (fs.existsSync(filePath) && !force) {
    return false;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
  return true;
}

function createComponent(options) {
  const name = pascalCase(options.name);
  const target = {
    name,
    path: options.componentPath || options.path || 'src/components',
    requireMsw: Boolean(options.requireMsw),
  };
  const templatesDir = options.templatesDir;
  const component = componentFiles(target);
  const templateMap = {
    [`${name}.tsx`]: 'component.tsx.hbs',
    [`${name}.test.tsx`]: 'component.test.tsx.hbs',
    [`${name}.stories.tsx`]: 'component.stories.tsx.hbs',
    'index.ts': 'index.ts.hbs',
  };
  const created = [];
  const skipped = [];

  Object.entries(templateMap).forEach(([fileName, templateName]) => {
    const template = fs.readFileSync(path.join(templatesDir, templateName), 'utf8');
    const filePath = path.resolve(options.cwd, component.componentDir, fileName);
    const didCreate = writeFileIfMissing(filePath, renderTemplate(template, name), options.force);
    (didCreate ? created : skipped).push(path.relative(options.cwd, filePath));
  });

  if (target.requireMsw) {
    const handlerPath = path.resolve(options.cwd, component.componentDir, `${name}.handlers.ts`);
    const handlerContent = `import { http, HttpResponse } from 'msw';\n\nexport const ${name}Handlers = [\n  http.get('/api/${dashCase(name)}', () => HttpResponse.json({ ok: true })),\n];\n`;
    const didCreate = writeFileIfMissing(handlerPath, handlerContent, options.force);
    (didCreate ? created : skipped).push(path.relative(options.cwd, handlerPath));
  }

  return {
    name,
    componentDir: component.componentDir,
    created,
    skipped,
  };
}

function runComponentStructureCheck(config, cwd, options = {}) {
  const targets = getTargets(config, options);

  if (targets.length === 0) {
    return {
      id: 'component-structure',
      label: 'Component structure',
      status: 'skipped',
      passed: true,
      reason: 'No components.targets or --component configured.',
    };
  }

  const missing = [];
  const checked = [];

  targets.forEach((target) => {
    const component = componentFiles(target);
    component.files.forEach((file) => {
      const relativePath = path.join(component.componentDir, file);
      checked.push(relativePath);
      if (!fs.existsSync(path.resolve(cwd, relativePath))) {
        missing.push(relativePath);
      }
    });
  });

  return {
    id: 'component-structure',
    label: 'Component structure',
    status: missing.length ? 'failed' : 'passed',
    passed: missing.length === 0,
    checked,
    missing,
    failures: missing.map((file) => `missing ${file}`),
  };
}

async function runOptionalComponentCommand(results, id, label, command, cwd, env) {
  if (!command) {
    results.push({
      id,
      label,
      status: 'skipped',
      passed: true,
      reason: `No components.commands.${id} configured.`,
    });
    return;
  }

  const result = await runShellCommand(command, { cwd, env });
  results.push({
    id,
    label,
    status: result.passed ? 'passed' : 'failed',
    passed: result.passed,
    command,
    durationMs: result.durationMs,
    stdout: result.stdout,
    stderr: result.stderr,
    error: result.error,
  });
}

async function runUiComponentChecks(config, cwd, options = {}) {
  const componentConfig = config.components || {};
  const commands = componentConfig.commands || {};
  const targets = getTargets(config, options);
  const targetNames = targets.map((target) => pascalCase(target.name)).join(',');
  const results = [runComponentStructureCheck(config, cwd, options)];
  const env = {
    FRONTEND_AGENT_COMPONENT: options.component || componentConfig.name || '',
    FRONTEND_AGENT_COMPONENTS: targetNames,
  };

  await runOptionalComponentCommand(results, 'typecheck', 'Component typecheck', commands.typecheck, cwd, env);
  await runOptionalComponentCommand(results, 'lint', 'Component lint', commands.lint, cwd, env);
  await runOptionalComponentCommand(results, 'test', 'Component tests', commands.test, cwd, env);
  await runOptionalComponentCommand(results, 'storybook', 'Storybook build', commands.storybook, cwd, env);
  await runOptionalComponentCommand(results, 'accessibility', 'Accessibility', commands.accessibility, cwd, env);
  await runOptionalComponentCommand(results, 'msw', 'MSW mocks', commands.msw, cwd, env);

  return results;
}

module.exports = {
  createComponent,
  runUiComponentChecks,
};
