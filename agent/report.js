const fs = require('fs');
const path = require('path');

function statusIcon(result) {
  if (result.status === 'skipped') {
    return 'SKIP';
  }

  return result.passed ? 'PASS' : 'FAIL';
}

function formatDuration(durationMs) {
  if (!durationMs) {
    return '';
  }

  return `${(durationMs / 1000).toFixed(1)}s`;
}

function formatBytes(bytes) {
  if (typeof bytes !== 'number') {
    return '-';
  }

  if (bytes > 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  return `${(bytes / 1024).toFixed(1)} KB`;
}

function renderDetails(result) {
  if (result.reason) {
    return result.reason;
  }

  if (result.failures && result.failures.length) {
    return result.failures.join('; ');
  }

  if (result.id === 'lighthouse' && result.metrics) {
    return [
      `perf ${result.metrics.performance}`,
      `a11y ${result.metrics.accessibility}`,
      `FCP ${result.metrics.fcpMs}ms`,
      `LCP ${result.metrics.lcpMs}ms`,
    ].join(', ');
  }

  if (result.id === 'bundle') {
    const increase =
      typeof result.increasePercent === 'number'
        ? `, increase ${result.increasePercent.toFixed(2)}%`
        : '';
    return `current ${formatBytes(result.currentBytes)}${increase}`;
  }

  if (result.id === 'openapi-schema') {
    const changed = result.changed ? 'changed' : 'unchanged';
    return `${changed}, hash ${result.currentHash ? result.currentHash.slice(0, 12) : '-'}`;
  }

  if (result.id === 'component-structure') {
    const checked = Array.isArray(result.checked) ? result.checked.length : 0;
    const missing = Array.isArray(result.missing) ? result.missing.length : 0;
    return `checked ${checked}, missing ${missing}`;
  }

  return result.command || '';
}

function renderMarkdown(report) {
  const lines = [
    `# ${report.title || 'Frontend Agent'}: ${report.passed ? 'PASS' : 'FAIL'}`,
    '',
    `Project: ${report.project}`,
    `Framework: ${report.framework}`,
    report.previewUrl ? `Preview: ${report.previewUrl}` : '',
    '',
    '| Check | Status | Duration | Details |',
    '| --- | --- | ---: | --- |',
  ].filter(Boolean);

  report.results.forEach((result) => {
    lines.push(
      `| ${result.label} | ${statusIcon(result)} | ${formatDuration(result.durationMs)} | ${renderDetails(
        result
      ).replace(/\|/g, '\\|')} |`
    );
  });

  if (!report.passed) {
    lines.push('', '## Suggested next actions');
    report.results
      .filter((result) => !result.passed)
      .forEach((result) => {
        lines.push(`- ${result.label}: ${renderDetails(result) || 'check command output'}`);
      });
  }

  return `${lines.join('\n')}\n`;
}

function writeReports(report, reportDir) {
  fs.mkdirSync(reportDir, { recursive: true });

  const reportName = report.reportName || 'report';
  const jsonPath = path.join(reportDir, `${reportName}.json`);
  const markdownPath = path.join(reportDir, `${reportName}.md`);
  const markdown = renderMarkdown(report);

  fs.writeFileSync(jsonPath, `${JSON.stringify(report, null, 2)}\n`);
  fs.writeFileSync(markdownPath, markdown);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
  }

  return {
    jsonPath,
    markdownPath,
    markdown,
  };
}

module.exports = {
  renderMarkdown,
  writeReports,
};
