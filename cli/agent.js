#!/usr/bin/env node

const path = require('path');
const { initProject } = require('../agent/init');
const { createComponent } = require('../agent/checks/components');
const { runApiSync, runRelease, runUiComponent } = require('../agent/runner');

function parseArgs(argv) {
  const args = { _: [] };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (!value.startsWith('--')) {
      args._.push(value);
      continue;
    }

    const key = value.slice(2);
    const next = argv[index + 1];

    if (!next || next.startsWith('--')) {
      args[key] = true;
      continue;
    }

    args[key] = next;
    index += 1;
  }

  return args;
}

function printHelp() {
  console.log(`frontend-agent

Usage:
  frontend-agent init [--force]
  frontend-agent component <Name> [--path src/components] [--msw] [--skip-verify]
  frontend-agent ui [--component Button] [--component-path src/components]
  frontend-agent sync
  frontend-agent check
  frontend-agent all
  frontend-agent create component <Name> [--path src/components] [--require-msw] [--force]
  frontend-agent run release [--config frontend-agent.config.cjs] [--report-dir .frontend-agent]
  frontend-agent run api-sync [--config frontend-agent.config.cjs] [--report-dir .frontend-agent]
  frontend-agent run ui-component [--component Button] [--component-path src/components]

Commands:
  init         Copy reusable frontend agent templates into the current project.
  component    Create a component, then verify it unless --skip-verify is set.
  ui           Shortcut for run ui-component.
  sync         Shortcut for run api-sync.
  check        Shortcut for run release.
  all          Run ui-component, api-sync, and release gates.
  create       Generate reusable frontend artifacts.
  run release Run the release quality gate harness.
  run api-sync Fetch OpenAPI, run generators, and verify API contracts.
  run ui-component Verify component structure, stories, tests, a11y, and mocks.
`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [command, subcommand] = args._;
  const cwd = process.cwd();

  if (!command || args.help || args.h) {
    printHelp();
    return;
  }

  if (command === 'component') {
    const name = subcommand;

    if (!name) {
      throw new Error('Component name is required. Usage: frontend-agent component <Name>');
    }

    const componentPath = args.path || args['component-path'];
    const requireMsw = Boolean(args.msw || args['require-msw']);
    const result = createComponent({
      cwd,
      name,
      componentPath,
      requireMsw,
      force: Boolean(args.force),
      templatesDir: path.resolve(__dirname, 'templates'),
    });

    result.created.forEach((file) => console.log(`created ${file}`));
    result.skipped.forEach((file) => console.log(`skipped ${file}`));

    if (!args['skip-verify']) {
      const verify = await runUiComponent({
        cwd,
        configPath: args.config,
        reportDir: args['report-dir'],
        component: name,
        componentPath,
        requireMsw,
      });
      console.log(verify.markdown);
      process.exitCode = verify.passed ? 0 : 1;
    }
    return;
  }

  if (command === 'ui') {
    const result = await runUiComponent({
      cwd,
      configPath: args.config,
      reportDir: args['report-dir'],
      component: args.component,
      componentPath: args['component-path'] || args.path,
      requireMsw: Boolean(args.msw || args['require-msw']),
    });

    console.log(result.markdown);
    process.exitCode = result.passed ? 0 : 1;
    return;
  }

  if (command === 'sync') {
    const result = await runApiSync({
      cwd,
      configPath: args.config,
      reportDir: args['report-dir'],
    });

    console.log(result.markdown);
    process.exitCode = result.passed ? 0 : 1;
    return;
  }

  if (command === 'check') {
    const result = await runRelease({
      cwd,
      configPath: args.config,
      reportDir: args['report-dir'],
    });

    console.log(result.markdown);
    process.exitCode = result.passed ? 0 : 1;
    return;
  }

  if (command === 'all') {
    const results = [];
    results.push(await runUiComponent({ cwd, configPath: args.config, reportDir: args['report-dir'] }));
    results.push(await runApiSync({ cwd, configPath: args.config, reportDir: args['report-dir'] }));
    results.push(await runRelease({ cwd, configPath: args.config, reportDir: args['report-dir'] }));

    results.forEach((result) => console.log(result.markdown));
    process.exitCode = results.every((result) => result.passed) ? 0 : 1;
    return;
  }

  if (command === 'create' && subcommand === 'component') {
    const name = args._[2];

    if (!name) {
      throw new Error('Component name is required. Usage: frontend-agent create component <Name>');
    }

    const result = createComponent({
      cwd,
      name,
      componentPath: args.path || args['component-path'],
      requireMsw: Boolean(args['require-msw']),
      force: Boolean(args.force),
      templatesDir: path.resolve(__dirname, 'templates'),
    });

    result.created.forEach((file) => console.log(`created ${file}`));
    result.skipped.forEach((file) => console.log(`skipped ${file}`));
    return;
  }

  if (command === 'run' && subcommand === 'api-sync') {
    const result = await runApiSync({
      cwd,
      configPath: args.config,
      reportDir: args['report-dir'],
    });

    console.log(result.markdown);
    process.exitCode = result.passed ? 0 : 1;
    return;
  }

  if (command === 'run' && subcommand === 'ui-component') {
    const result = await runUiComponent({
      cwd,
      configPath: args.config,
      reportDir: args['report-dir'],
      component: args.component,
      componentPath: args['component-path'] || args.path,
      requireMsw: Boolean(args['require-msw']),
    });

    console.log(result.markdown);
    process.exitCode = result.passed ? 0 : 1;
    return;
  }

  if (command === 'init') {
    const result = initProject({
      cwd,
      force: Boolean(args.force),
      templatesDir: path.resolve(__dirname, '..', 'templates'),
    });

    result.created.forEach((file) => console.log(`created ${file}`));
    result.skipped.forEach((file) => console.log(`skipped ${file}`));
    return;
  }

  if (command === 'run' && subcommand === 'release') {
    const result = await runRelease({
      cwd,
      configPath: args.config,
      reportDir: args['report-dir'],
    });

    console.log(result.markdown);
    process.exitCode = result.passed ? 0 : 1;
    return;
  }

  printHelp();
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
