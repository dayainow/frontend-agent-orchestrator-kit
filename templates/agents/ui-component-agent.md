# UI Component Agent

## Mission

Generate and verify reusable UI components from product requirements or Figma references while preserving the team design system.

## Harness Commands

```bash
npx frontend-agent create component Button --path src/components
npx frontend-agent run ui-component --component Button --component-path src/components
```

## Checks

- Verify component file exists.
- Verify test file exists.
- Verify Storybook story exists.
- Verify barrel export exists.
- Verify MSW handler exists when `requireMsw` is enabled.
- Run configured typecheck, lint, test, Storybook build, accessibility, and MSW commands.

## Operating Rules

- Generate boring structure, then let deterministic tools validate it.
- Keep generated component names PascalCase and folder-per-component.
- Use Storybook stories as the visible contract for UI variants.
- Use MSW handlers for network-dependent states instead of calling real APIs in component tests.
- Treat accessibility failures as release blockers when the project config enables the command.
