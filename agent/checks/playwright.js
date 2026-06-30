const { runShellCommand } = require('../exec');

async function runPlaywrightCheck(config, cwd, previewUrl) {
  const command = config.playwright.command;

  if (!command) {
    return {
      id: 'playwright',
      label: 'Playwright',
      status: 'skipped',
      passed: true,
      reason: 'No playwright.command configured.',
    };
  }

  const result = await runShellCommand(command, {
    cwd,
    env: {
      FRONTEND_AGENT_PREVIEW_URL: previewUrl || '',
    },
    timeoutMs: config.playwright.timeoutMs,
  });

  return {
    id: 'playwright',
    label: 'Playwright',
    status: result.passed ? 'passed' : 'failed',
    passed: result.passed,
    command,
    durationMs: result.durationMs,
    stdout: result.stdout,
    stderr: result.stderr,
    error: result.error,
  };
}

module.exports = {
  runPlaywrightCheck,
};
