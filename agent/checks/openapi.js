const fs = require('fs');
const http = require('http');
const https = require('https');
const crypto = require('crypto');
const path = require('path');
const { runShellCommand } = require('../exec');

function isUrl(value) {
  return /^https?:\/\//.test(value);
}

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }

  if (value && typeof value === 'object') {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(',')}}`;
  }

  return JSON.stringify(value);
}

function hashContent(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function fetchUrl(url, redirectCount = 0) {
  const client = url.startsWith('https:') ? https : http;

  return new Promise((resolve, reject) => {
    const request = client.get(url, (response) => {
      const status = response.statusCode || 0;

      if ([301, 302, 303, 307, 308].includes(status) && response.headers.location) {
        response.resume();
        if (redirectCount > 5) {
          reject(new Error(`Too many redirects while fetching ${url}`));
          return;
        }
        resolve(fetchUrl(new URL(response.headers.location, url).toString(), redirectCount + 1));
        return;
      }

      if (status < 200 || status >= 300) {
        response.resume();
        reject(new Error(`Failed to fetch ${url}: HTTP ${status}`));
        return;
      }

      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });

    request.on('error', reject);
    request.setTimeout(1000 * 30, () => {
      request.destroy(new Error(`Timed out while fetching ${url}`));
    });
  });
}

async function readSchema(openapiConfig, cwd) {
  const source = openapiConfig.schemaUrl || openapiConfig.schemaPath;

  if (!source) {
    return null;
  }

  const raw = isUrl(source)
    ? await fetchUrl(source)
    : fs.readFileSync(path.resolve(cwd, source), 'utf8');
  const parsed = JSON.parse(raw);
  const stable = stableStringify(parsed);

  return {
    source,
    schema: parsed,
    stable,
    hash: hashContent(stable),
  };
}

function readHashFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return null;
  }

  return fs.readFileSync(filePath, 'utf8').trim() || null;
}

async function runOptionalCommand(checks, id, label, command, cwd, env) {
  if (!command) {
    checks.push({
      id,
      label,
      status: 'skipped',
      passed: true,
      reason: `No ${id} command configured.`,
    });
    return;
  }

  const result = await runShellCommand(command, { cwd, env });
  checks.push({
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

async function runApiSyncChecks(config, cwd, reportDir) {
  const openapiConfig = config.openapi || {};
  const results = [];

  if (!openapiConfig.schemaUrl && !openapiConfig.schemaPath) {
    return [
      {
        id: 'openapi-schema',
        label: 'OpenAPI schema',
        status: 'skipped',
        passed: true,
        reason: 'No openapi.schemaUrl or openapi.schemaPath configured.',
      },
    ];
  }

  fs.mkdirSync(reportDir, { recursive: true });

  const schema = await readSchema(openapiConfig, cwd);
  const schemaOutputPath = path.resolve(
    cwd,
    openapiConfig.schemaOutputPath || path.join(reportDir, 'openapi-schema.json')
  );
  const currentHashPath = path.resolve(
    cwd,
    openapiConfig.currentHashPath || path.join(reportDir, 'openapi-current.sha256')
  );
  const baselineHashPath = openapiConfig.baselineHashPath
    ? path.resolve(cwd, openapiConfig.baselineHashPath)
    : null;
  const baselineHash = readHashFile(baselineHashPath);
  const changed = baselineHash ? baselineHash !== schema.hash : false;
  const failures = [];

  if (changed && openapiConfig.failOnChange) {
    failures.push(`schema hash changed from ${baselineHash.slice(0, 12)} to ${schema.hash.slice(0, 12)}`);
  }

  fs.mkdirSync(path.dirname(schemaOutputPath), { recursive: true });
  fs.writeFileSync(schemaOutputPath, `${JSON.stringify(schema.schema, null, 2)}\n`);
  fs.mkdirSync(path.dirname(currentHashPath), { recursive: true });
  fs.writeFileSync(currentHashPath, `${schema.hash}\n`);

  results.push({
    id: 'openapi-schema',
    label: 'OpenAPI schema',
    status: failures.length ? 'failed' : 'passed',
    passed: failures.length === 0,
    source: schema.source,
    schemaOutputPath,
    currentHashPath,
    baselineHashPath,
    currentHash: schema.hash,
    baselineHash,
    changed,
    failures,
  });

  const env = {
    FRONTEND_AGENT_OPENAPI_SCHEMA: schemaOutputPath,
    FRONTEND_AGENT_OPENAPI_HASH: schema.hash,
  };

  await runOptionalCommand(
    results,
    'openapi-generate',
    'Generate API types/client',
    openapiConfig.generateCommand,
    cwd,
    env
  );
  await runOptionalCommand(
    results,
    'msw-generate',
    'Generate MSW mocks',
    openapiConfig.mswCommand,
    cwd,
    env
  );

  const verifyCommands = openapiConfig.verifyCommands || {};
  await runOptionalCommand(results, 'api-typecheck', 'API typecheck', verifyCommands.typecheck, cwd, env);
  await runOptionalCommand(results, 'api-tests', 'API tests', verifyCommands.test, cwd, env);

  return results;
}

module.exports = {
  runApiSyncChecks,
};
