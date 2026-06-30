const path = require('path');
const { loadConfig, withDefaults } = require('./config');
const { runCommandChecks } = require('./checks/commands');
const { runBundleCheck } = require('./checks/bundle');
const { getPreviewUrl, runLighthouseCheck } = require('./checks/lighthouse');
const { runPlaywrightCheck } = require('./checks/playwright');
const { runApiSyncChecks } = require('./checks/openapi');
const { runUiComponentChecks } = require('./checks/components');
const { writeReports } = require('./report');

async function runRelease(options) {
  const cwd = options.cwd || process.cwd();
  const loaded = loadConfig(cwd, options.configPath);
  const config = withDefaults(loaded.config);
  const reportDir = path.resolve(cwd, options.reportDir || '.frontend-agent');
  const previewUrl = getPreviewUrl(config);

  const results = [];
  results.push(...(await runCommandChecks(config, cwd)));
  results.push(await runPlaywrightCheck(config, cwd, previewUrl));
  results.push(await runLighthouseCheck(config, cwd, reportDir));
  results.push(runBundleCheck(config, cwd));

  const report = {
    title: 'Frontend Release Gate',
    reportName: 'release-report',
    project: config.project,
    framework: config.framework,
    configPath: loaded.configPath,
    previewUrl,
    generatedAt: new Date().toISOString(),
    passed: results.every((result) => result.passed),
    results,
  };

  const written = writeReports(report, reportDir);

  return {
    ...report,
    ...written,
  };
}

async function runApiSync(options) {
  const cwd = options.cwd || process.cwd();
  const loaded = loadConfig(cwd, options.configPath);
  const config = withDefaults(loaded.config);
  const reportDir = path.resolve(cwd, options.reportDir || '.frontend-agent');
  const results = await runApiSyncChecks(config, cwd, reportDir);

  const report = {
    title: 'Frontend API Sync Gate',
    reportName: 'api-sync-report',
    project: config.project,
    framework: config.framework,
    configPath: loaded.configPath,
    generatedAt: new Date().toISOString(),
    passed: results.every((result) => result.passed),
    results,
  };

  const written = writeReports(report, reportDir);

  return {
    ...report,
    ...written,
  };
}

async function runUiComponent(options) {
  const cwd = options.cwd || process.cwd();
  const loaded = loadConfig(cwd, options.configPath);
  const config = withDefaults(loaded.config);
  const reportDir = path.resolve(cwd, options.reportDir || '.frontend-agent');
  const results = await runUiComponentChecks(config, cwd, options);

  const report = {
    title: 'Frontend UI Component Gate',
    reportName: 'ui-component-report',
    project: config.project,
    framework: config.framework,
    configPath: loaded.configPath,
    generatedAt: new Date().toISOString(),
    passed: results.every((result) => result.passed),
    results,
  };

  const written = writeReports(report, reportDir);

  return {
    ...report,
    ...written,
  };
}

module.exports = {
  runRelease,
  runApiSync,
  runUiComponent,
};
