---
name: add-component
description: Add a new component to the Aderant design system the system way - tokens first, accessible primitive, stories with usage guidance, tests with axe, and a passing npm run check.
---

# Add a component

1. **Check it does not exist.** Ask the Storybook MCP server for existing components and stories.
   If an existing component can be composed or extended with a variant, do that instead.
2. **Find the tokens.** Search `build/tokens.manifest.json` for the semantic tokens the component needs
   (text, layer, status, divider, focus). List them before writing code.
3. **Add component tokens** in `tokens/component/<name>.tokens.json`, aliasing semantic tokens only.
   If a needed semantic token is missing, stop and ask a person; do not invent one.
4. **Build on a primitive.** If WAI-ARIA has a pattern for it (dialog, menu, tabs, tooltip, switch),
   use the Radix primitive. Otherwise use native HTML elements.
5. **Write the files** in `src/components/<Name>/`:
   - `<Name>.tsx`: typed props with JSDoc; variants as `data-*` attributes.
   - `<Name>.css`: only `var(--ds-*)` and `--_*` private properties.
   - `<Name>.stories.tsx`: a Playground, one story per meaningful state, and a docs description
     that says when to use it and when not to.
   - `<Name>.test.tsx`: roles and names, keyboard behaviour, disabled state, and `axeViolations()` returning `[]`.
6. **Export it** from `src/index.ts`.
7. **Run `npm run check`.** Fix every error. Do not edit `tokens/audit-baseline.json`.
8. **Summarise for review:** tokens added, primitive used, states covered, anything you were unsure about.
