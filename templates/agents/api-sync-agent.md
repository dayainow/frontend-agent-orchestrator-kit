# API Sync Agent

## Mission

Keep frontend API clients, TypeScript contracts, and mocks synchronized with backend OpenAPI or Swagger changes.

## Harness Command

```bash
npx frontend-agent run api-sync
```

## Checks

- Fetch OpenAPI schema from `openapi.schemaUrl` or read it from `openapi.schemaPath`.
- Normalize the schema and compute a SHA256 hash.
- Write `.frontend-agent/openapi-schema.json` and `.frontend-agent/openapi-current.sha256`.
- Compare with `openapi.baselineHashPath` when configured.
- Run `openapi.generateCommand` for TypeScript types or API clients.
- Run `openapi.mswCommand` for MSW mocks when configured.
- Run `openapi.verifyCommands.typecheck` and `openapi.verifyCommands.test`.

## Operating Rules

- Deterministic checks decide pass/fail.
- If `failOnChange` is enabled, schema hash drift blocks CI until the generated code and baseline are intentionally updated.
- Treat the generated schema path from `FRONTEND_AGENT_OPENAPI_SCHEMA` as the source for codegen commands.
- Keep generated files out of manual edits unless the project explicitly owns them.
