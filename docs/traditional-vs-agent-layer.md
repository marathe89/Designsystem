# Traditional vs agent layer, step by step

The same Aderant system, the same governance intent. What changes is where the truth lives and who (or what) checks it.

## 1. Tokens

**Traditional.** Eight Figma variable collections: `Aderant/colors` (primitives), `Color Tokens` (semantic and component,
Base and Dark modes), `Typography`, `Typography Tokens`, `spacing`, `shape`, `Elevation`, plus MUI's `palette` and
borrowed `encora/colors` and `material/colors`. Engineers read values in Dev Mode and re-typed them per tech stack.

**Agent layer.** `scripts/figma-to-dtcg.mjs` migrated 151 variables into DTCG files in one run. Each token keeps
`$extensions["com.figma"]` pointing at its original variable, so a designer can trace any CSS variable back to Figma.
Style Dictionary v5 builds CSS custom properties (with aliases kept as `var()` references), JS constants and a manifest.

## 2. Modes

**Traditional.** Dark mode existed as a Figma mode but was never finished: 22 colours were left as literal `#FFFFFF`.
Nothing in Figma marks that as an error, so it looked complete.

**Agent layer.** Light and dark are separate files with identical keys. The audit compares them and fails on
placeholders. A new density mode (`comfortable`, `compact`) shows how a mode is added without touching components.

## 3. Components

**Traditional.** MUI components customised in Figma with full variant matrices (for example, Tabs by icon position,
direction, alignment, emphasis and state). Each product team then rebuilt them in Angular, React or a third stack.

**Agent layer.** One React implementation per component, on Radix where WAI-ARIA has a pattern. Variants are
`data-*` attributes, so the CSS reads like the Figma variant properties. Every component ships with stories, usage
guidance and tests that include an axe check.

## 4. Governance

**Traditional.** Propose → Review → Approve → Document → Release, run by the core team and product-line satellites.
Semantic versioning, Monday releases, Slack announcements, office hours. Quality depended on reviewers noticing.

**Agent layer.** The same process, with gates a reviewer cannot forget:

| Gate | Catches |
| --- | --- |
| `npm run audit` | Broken aliases, dark placeholders, foreign palettes, duplicate sources, naming, WCAG contrast |
| stylelint | Raw hex, colour functions, hard-coded sizes in component CSS |
| `lint:usage` | Invented token names, palette colours used directly, deprecated tokens |
| typecheck + tests | Prop misuse, roles and names, keyboard behaviour, axe violations |

The audit baseline records the 46 legacy issues so they are visible, and CI fails on any new one.

## 5. Migration

**Traditional.** Deprecate in docs, announce, and wait for teams to update. Renames were risky, so typos like
`primary-disbale` stayed.

**Agent layer.** `npm run rename-token -- <old> <new>` moves the token, leaves a deprecated alias, rewrites usages and
carries known issues to the new name. Consumers outside the repo keep working until the next major version.

## 6. Working with AI

**Traditional.** An agent asked to build an Aderant screen would guess colours from screenshots.

**Agent layer.** The agent reads `CLAUDE.md`, looks tokens up in the manifest, reads components through the Storybook
MCP server, follows the `add-component` skill, and has to pass `npm run check`. Its output is reviewed like anyone's.

## What stays human

Deciding what a token means, approving new semantic tokens, growing the audit baseline, and judging whether a
component should exist at all. The agent layer makes those decisions enforceable; it does not make them.
