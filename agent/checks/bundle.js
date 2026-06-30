const fs = require('fs');
const path = require('path');

function collectFiles(target) {
  if (!fs.existsSync(target)) {
    return [];
  }

  const stat = fs.statSync(target);

  if (stat.isFile()) {
    return [target];
  }

  if (!stat.isDirectory()) {
    return [];
  }

  return fs.readdirSync(target).flatMap((entry) => collectFiles(path.join(target, entry)));
}

function sumBytes(paths) {
  return paths
    .flatMap((target) => collectFiles(target))
    .reduce((total, file) => total + fs.statSync(file).size, 0);
}

function readNumberFile(cwd, filePath) {
  if (!filePath) {
    return null;
  }

  const resolved = path.resolve(cwd, filePath);
  if (!fs.existsSync(resolved)) {
    return null;
  }

  const value = Number(fs.readFileSync(resolved, 'utf8').trim());
  return Number.isFinite(value) ? value : null;
}

function runBundleCheck(config, cwd) {
  const bundleConfig = config.bundle || {};
  const paths = Array.isArray(bundleConfig.paths) ? bundleConfig.paths : [];

  if (paths.length === 0) {
    return {
      id: 'bundle',
      label: 'Bundle size',
      status: 'skipped',
      passed: true,
      reason: 'No bundle.paths configured.',
    };
  }

  const resolvedPaths = paths.map((target) => path.resolve(cwd, target));
  const currentBytes = sumBytes(resolvedPaths);
  const baselineBytes =
    typeof bundleConfig.baselineBytes === 'number'
      ? bundleConfig.baselineBytes
      : readNumberFile(cwd, bundleConfig.baselineBytesFile);
  const maxBytes =
    typeof bundleConfig.maxBytes === 'number' ? bundleConfig.maxBytes : config.budgets.bundleMaxBytes;

  const failures = [];

  if (typeof maxBytes === 'number' && currentBytes > maxBytes) {
    failures.push(`bundle ${currentBytes} bytes > ${maxBytes} bytes`);
  }

  let increasePercent = null;
  if (typeof baselineBytes === 'number' && baselineBytes > 0) {
    increasePercent = ((currentBytes - baselineBytes) / baselineBytes) * 100;
    if (
      typeof config.budgets.bundleIncreasePercent === 'number' &&
      increasePercent > config.budgets.bundleIncreasePercent
    ) {
      failures.push(
        `bundle increase ${increasePercent.toFixed(2)}% > ${config.budgets.bundleIncreasePercent}%`
      );
    }
  }

  return {
    id: 'bundle',
    label: 'Bundle size',
    status: failures.length ? 'failed' : 'passed',
    passed: failures.length === 0,
    paths,
    currentBytes,
    baselineBytes,
    increasePercent,
    failures,
  };
}

module.exports = {
  runBundleCheck,
};
