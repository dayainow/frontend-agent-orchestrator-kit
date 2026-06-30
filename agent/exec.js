const { exec } = require('child_process');

function trimOutput(value, maxLength = 6000) {
  if (!value) {
    return '';
  }

  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, 1000)}\n...[output truncated]...\n${value.slice(-maxLength + 1000)}`;
}

function runShellCommand(command, options = {}) {
  const startedAt = Date.now();

  return new Promise((resolve) => {
    exec(
      command,
      {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        maxBuffer: options.maxBuffer || 1024 * 1024 * 10,
        timeout: options.timeoutMs || 1000 * 60 * 20,
      },
      (error, stdout, stderr) => {
        resolve({
          command,
          exitCode: error && typeof error.code === 'number' ? error.code : 0,
          passed: !error,
          durationMs: Date.now() - startedAt,
          stdout: trimOutput(stdout),
          stderr: trimOutput(stderr),
          error: error ? error.message : '',
        });
      }
    );
  });
}

module.exports = {
  runShellCommand,
};
