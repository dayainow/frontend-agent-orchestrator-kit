const fs = require('fs');
const path = require('path');
const { runShellCommand } = require('../exec');

function shellQuote(value) {
  return `'${String(value).replace(/'/g, "'\\''")}'`;
}

function getPreviewUrl(config) {
  if (config.preview.url) {
    return config.preview.url;
  }

  if (process.env.FRONTEND_AGENT_PREVIEW_URL) {
    return process.env.FRONTEND_AGENT_PREVIEW_URL;
  }

  if (process.env.VERCEL_URL) {
    return process.env.VERCEL_URL.startsWith('http')
      ? process.env.VERCEL_URL
      : `https://${process.env.VERCEL_URL}`;
  }

  return '';
}

function categoryScore(report, key) {
  const category = report.categories && report.categories[key];
  return category && typeof category.score === 'number'
    ? Math.round(category.score * 100)
    : null;
}

function auditNumericValue(report, key) {
  const audit = report.audits && report.audits[key];
  return audit && typeof audit.numericValue === 'number'
    ? Math.round(audit.numericValue)
    : null;
}

function evaluateLighthouseMetrics(metrics, budgets) {
  const failures = [];

  if (
    typeof budgets.lighthousePerformance === 'number' &&
    typeof metrics.performance === 'number' &&
    metrics.performance < budgets.lighthousePerformance
  ) {
    failures.push(`performance ${metrics.performance} < ${budgets.lighthousePerformance}`);
  }

  if (
    typeof budgets.accessibility === 'number' &&
    typeof metrics.accessibility === 'number' &&
    metrics.accessibility < budgets.accessibility
  ) {
    failures.push(`accessibility ${metrics.accessibility} < ${budgets.accessibility}`);
  }

  if (
    typeof budgets.fcpMs === 'number' &&
    typeof metrics.fcpMs === 'number' &&
    metrics.fcpMs > budgets.fcpMs
  ) {
    failures.push(`FCP ${metrics.fcpMs}ms > ${budgets.fcpMs}ms`);
  }

  if (
    typeof budgets.lcpMs === 'number' &&
    typeof metrics.lcpMs === 'number' &&
    metrics.lcpMs > budgets.lcpMs
  ) {
    failures.push(`LCP ${metrics.lcpMs}ms > ${budgets.lcpMs}ms`);
  }

  return failures;
}

async function runLighthouseCheck(config, cwd, reportDir) {
  const previewUrl = getPreviewUrl(config);

  if (!config.lighthouse.enabled && !config.lighthouse.command) {
    return {
      id: 'lighthouse',
      label: 'Lighthouse',
      status: 'skipped',
      passed: true,
      reason: 'Set lighthouse.enabled or lighthouse.command to run this check.',
      previewUrl,
    };
  }

  if (!previewUrl) {
    return {
      id: 'lighthouse',
      label: 'Lighthouse',
      status: 'skipped',
      passed: true,
      reason: 'No preview URL found.',
    };
  }

  const outputPath = path.resolve(reportDir, 'lighthouse.json');
  const command =
    config.lighthouse.command ||
    `npx lighthouse ${shellQuote(previewUrl)} --quiet --chrome-flags='--headless' --output=json --output-path=${shellQuote(outputPath)}`;

  const result = await runShellCommand(command, {
    cwd,
    timeoutMs: config.lighthouse.timeoutMs || 1000 * 60 * 5,
  });

  if (!result.passed) {
    return {
      id: 'lighthouse',
      label: 'Lighthouse',
      status: 'failed',
      passed: false,
      command,
      previewUrl,
      durationMs: result.durationMs,
      stdout: result.stdout,
      stderr: result.stderr,
      error: result.error,
    };
  }

  if (!fs.existsSync(outputPath)) {
    return {
      id: 'lighthouse',
      label: 'Lighthouse',
      status: 'failed',
      passed: false,
      command,
      previewUrl,
      durationMs: result.durationMs,
      error: `Lighthouse output not found: ${outputPath}`,
    };
  }

  const report = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
  const metrics = {
    performance: categoryScore(report, 'performance'),
    accessibility: categoryScore(report, 'accessibility'),
    bestPractices: categoryScore(report, 'best-practices'),
    seo: categoryScore(report, 'seo'),
    fcpMs: auditNumericValue(report, 'first-contentful-paint'),
    lcpMs: auditNumericValue(report, 'largest-contentful-paint'),
  };
  const failures = evaluateLighthouseMetrics(metrics, config.budgets);

  return {
    id: 'lighthouse',
    label: 'Lighthouse',
    status: failures.length ? 'failed' : 'passed',
    passed: failures.length === 0,
    command,
    previewUrl,
    durationMs: result.durationMs,
    metrics,
    failures,
  };
}

module.exports = {
  getPreviewUrl,
  runLighthouseCheck,
};
