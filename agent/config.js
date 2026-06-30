const fs = require('fs');
const path = require('path');

const CONFIG_FILES = [
  'frontend-agent.config.cjs',
  'frontend-agent.config.js',
  'frontend-agent.config.json',
];

function findConfig(cwd, configPath) {
  if (configPath) {
    const resolved = path.resolve(cwd, configPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Config file not found: ${resolved}`);
    }
    return resolved;
  }

  const found = CONFIG_FILES
    .map((file) => path.resolve(cwd, file))
    .find((file) => fs.existsSync(file));

  if (!found) {
    throw new Error(
      `No frontend agent config found. Run "frontend-agent init" or create ${CONFIG_FILES[0]}.`
    );
  }

  return found;
}

function loadConfig(cwd, configPath) {
  const resolved = findConfig(cwd, configPath);
  const extension = path.extname(resolved);

  if (extension === '.json') {
    return {
      config: JSON.parse(fs.readFileSync(resolved, 'utf8')),
      configPath: resolved,
    };
  }

  delete require.cache[require.resolve(resolved)];
  const loaded = require(resolved);

  return {
    config: loaded.default || loaded,
    configPath: resolved,
  };
}

function withDefaults(config) {
  return {
    project: config.project || path.basename(process.cwd()),
    framework: config.framework || 'react',
    routes: Array.isArray(config.routes) ? config.routes : ['/'],
    commands: config.commands || {},
    budgets: config.budgets || {},
    preview: config.preview || {},
    playwright: config.playwright || {},
    lighthouse: config.lighthouse || {},
    bundle: config.bundle || {},
    openapi: config.openapi || {},
    components: config.components || {},
    report: config.report || {},
  };
}

module.exports = {
  loadConfig,
  withDefaults,
};
