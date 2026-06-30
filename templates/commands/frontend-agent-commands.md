# Frontend Agent Commands

## Daily shortcuts

```bash
# Create and verify one component
npx frontend-agent component ProductCard --path src/components --msw

# Verify configured UI component targets
npx frontend-agent ui

# Sync OpenAPI contracts
npx frontend-agent sync

# Run release quality gate
npx frontend-agent check

# Run all gates
npx frontend-agent all
```

## Explicit commands

```bash
npx frontend-agent create component ProductCard --path src/components --require-msw
npx frontend-agent run ui-component --component ProductCard --component-path src/components --require-msw
npx frontend-agent run api-sync
npx frontend-agent run release
```

## Suggested package.json scripts

```json
{
  "scripts": {
    "agent:ui": "frontend-agent ui",
    "agent:sync": "frontend-agent sync",
    "agent:check": "frontend-agent check",
    "agent:all": "frontend-agent all",
    "agent:component": "frontend-agent component"
  }
}
```
