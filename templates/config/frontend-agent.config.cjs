/**
 * Frontend release gate config.
 *
 * Keep project-specific rules here and keep the runner reusable across repos.
 */
module.exports = {
  project: 'my-frontend-app',
  framework: 'next-app-router',

  routes: ['/', '/login', '/dashboard'],

  commands: {
    typecheck: 'npm run typecheck',
    lint: 'npm run lint',
    test: 'npm test',
    build: 'npm run build',
  },

  budgets: {
    lighthousePerformance: 90,
    accessibility: 95,
    fcpMs: 1200,
    lcpMs: 2500,
    bundleIncreasePercent: 5,
  },

  preview: {
    provider: 'vercel',
    // url: 'https://preview.example.com',
  },

  playwright: {
    // command: 'npx playwright test',
    timeoutMs: 1000 * 60 * 10,
  },

  lighthouse: {
    enabled: false,
    timeoutMs: 1000 * 60 * 5,
  },

  bundle: {
    // paths: ['.next/static/chunks'],
    // baselineBytesFile: '.frontend-agent/bundle-baseline.txt',
    // maxBytes: 3 * 1024 * 1024,
  },

  openapi: {
    // schemaUrl: 'https://api.example.com/openapi.json',
    // schemaPath: './openapi.json',
    schemaOutputPath: '.frontend-agent/openapi-schema.json',
    currentHashPath: '.frontend-agent/openapi-current.sha256',
    // baselineHashPath: '.frontend-agent/openapi-baseline.sha256',
    failOnChange: false,
    // generateCommand: 'npx openapi-typescript "$FRONTEND_AGENT_OPENAPI_SCHEMA" -o src/shared/api/generated/schema.ts',
    // mswCommand: 'npm run generate:msw',
    verifyCommands: {
      // typecheck: 'npm run typecheck',
      // test: 'npm test -- --runInBand',
    },
  },

  components: {
    rootDir: 'src/components',
    requireMsw: false,
    targets: [
      // { name: 'Button', path: 'src/components', requireMsw: false },
    ],
    commands: {
      typecheck: 'npm run typecheck',
      lint: 'npm run lint',
      test: 'npm test',
      // storybook: 'npm run build-storybook',
      // accessibility: 'npm run test:a11y',
      // msw: 'npm run test:msw',
    },
  },
};
