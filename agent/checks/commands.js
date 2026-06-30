const { runShellCommand } = require('../exec');

const COMMAND_CHECKS = [
  ['typecheck', 'Type check'],
  ['lint', 'Lint'],
  ['test', 'Tests'],
  ['build', 'Build'],
];

async function runCommandChecks(config, cwd) {
  const results = [];

  for (const [key, label] of COMMAND_CHECKS) {
    const command = config.commands[key];

    if (!command) {
      results.push({
        id: key,
        label,
        status: 'skipped',
        passed: true,
        reason: `No commands.${key} configured.`,
      });
      continue;
    }

    const result = await runShellCommand(command, { cwd });
    results.push({
      id: key,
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

  return results;
}

module.exports = {
  runCommandChecks,
};
