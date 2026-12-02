# AI playbook: the Button, Figma to production

How AI was used for each step of the Button update, with the exact prompt, what the agent reads, what checks its
work, and what a person still decides. Agent: Claude Code in this repo. Rules: [CLAUDE.md](../CLAUDE.md).
Skill: [add-component](../.claude/skills/add-component/SKILL.md).

The principle: **AI does the work, the system checks the work, a person decides what the system means.**

| # | Step | AI does | Checked by | Person decides |
| --- | --- | --- | --- | --- |
| 1 | Generate React from the design spec | Extracts 320 Figma variants into a spec, maps them to props, writes the component | `npm run drift`, typecheck | Prop names, what is public API |
| 2 | Read and follow token definitions | Looks tokens up in the manifest, aliases the scales, proposes new component tokens | `lint:usage`, stylelint, `audit` | Whether a new token should exist |
| 3 | Generate Storybook stories | One story per Figma property, with usage notes | Storybook build, a11y addon | Usage guidance wording |
| 4 | Create component documentation | MDX page; token and decision tables generated from source | Docs build | When to use / not |
| 5 | Write unit and accessibility tests | Behaviour, keyboard, ARIA, axe across the variant matrix | `vitest` in CI | Which behaviour is correct |
| 6 | Identify deviations from the design system | Drift check (code vs Figma), token audit (tokens vs rules) | CI fails on new issues | Accept or reject each difference |
| 7 | Update components safely | Additive props, backward-compatibility tests first, codemod for renames | Contract tests, full `npm run check`, PR review | Merge |

---

## 1. Generate React components from design specifications

**Prompt**

> Read the Button component set in Figma (file ypoLWW7LJCSD860ZiiTiLJ, page "Buttons").
> Use get_metadata to list every variant and its properties, and get_design_context on one Enabled node per size,
> one Loading node, one Squared node and one Rounded node. Save the result as spec/figma/button.json in the same
> shape as other specs: properties mapped to code props, sizes with node ids, and anything you could not confirm
> marked in "evidence". Do not write any code yet.

> Now update src/components/Button to match spec/figma/button.json. Follow CLAUDE.md. Changes must be additive:
> a Button with none of the new props must render exactly as today. Write the backward-compatibility tests first.

**What the agent reads:** Figma MCP (`get_metadata`, `get_design_context`), `CLAUDE.md`, existing `Button.tsx`.

**Why a spec file and not "Figma to code" in one go:** the Figma MCP output is React + Tailwind with absolute values.
It is a reference, not code for this system. Saving it as a spec gives a reviewable contract and lets the drift
check run on every PR without calling Figma (the Figma MCP Starter plan has a low call limit; it ran out during this work).

**Watch for:** the generated code used `div`s and Tailwind. The agent must translate to a native `<button>`,
`data-*` variants and `--ds-*` tokens. It also invented prop names like `startIcon1`; people name the API.

## 2. Read and follow token definitions

**Prompt**

> List every token the Button sizes need. Look each one up in build/tokens.manifest.json. Where Figma used a
> variable (font size, weight, radius, spacing), alias it. Where Figma hard-coded a value, propose a component
> token in tokens/component/button-size.tokens.json and say so. Do not invent semantic tokens.

**Checked by:** `lint:usage` (unknown tokens, palette colours used directly, deprecated tokens, with a suggestion
of the nearest real token), stylelint (no hex, rgb or px in component CSS), `audit` (dark placeholders, contrast,
foreign palettes; fails on new issues).

**Show it fail:** add `border-left: 4px solid #1379ce;` to `Button.css` and run `npm run lint`.

## 3. Generate Storybook stories

**Prompt**

> Write stories for Button: a Playground with controls for every Figma property, then one story per Figma
> property (Sizes, Shapes, WithIcons, IconOnly, Loading, FullWidth). Each story gets a one-line JSDoc saying when
> to use it. Use only --ds-* tokens in story layout styles. Link the Figma component set in parameters.design.

**Checked by:** Storybook build in CI; the a11y addon runs axe on every story (`a11y.test: 'error'`).

## 4. Create component documentation

**Prompt**

> Write src/components/Button/Button.mdx: when to use, when not to use, the Figma-to-code mapping table,
> accessibility notes, and the examples. Do not hand-write a token list: use the TokenTable block with the CSS
> source, and the DecisionTable block with spec.decisions, so the docs cannot go out of date.

**Why generated tables:** hand-written token docs drift within a release. Here the table is computed from
`Button.css` and the manifest at build time. The Storybook MCP server then serves the same docs to coding agents,
so the next agent reads the rules instead of guessing.

## 5. Write unit and accessibility tests

**Prompt**

> Write tests for every behaviour in the spec: each size and shape sets its data attribute; iconOnly takes its
> name from aria-label and warns without one; loading keeps focus, ignores clicks, sets aria-busy and adds
> "loading" to the name; icons are aria-hidden. Add one axe test that renders every size x shape x state.
> Keep the existing tests unchanged: they are the contract for current callers.

**Checked by:** `vitest` (28 tests). Colour contrast is checked by the token audit, because jsdom cannot compute it.

**Watch for:** an agent "fixing" a failing test by changing the expectation. The rule in CLAUDE.md: tests for
existing behaviour are a contract; change the code, not the test.

## 6. Identify deviations from design-system standards

**Prompt**

> Run npm run drift and npm run audit. Explain each finding in plain language, group them by cause, and say which
> are code bugs, which are Figma problems, and which need a designer's decision. Do not change anything yet.

**What it found on the original Button:** 40 drift errors ([before](drift-report-before.md)): no size, shape,
icon-only, loading or full-width support, and no size tokens. Plus three differences where Figma itself was
inconsistent or questionable (loading variants 4px taller, a large drop shadow on every filled button, no default
size). Those are recorded as `needs-designer` decisions, not silently "fixed".

## 7. Update components safely

**Prompt**

> Before changing Button.tsx, add a "backward compatibility" test: a Button with no new props has no new
> attributes and keeps its classes and native attributes. Then add the new props. Every new prop must default to
> today's behaviour. Run npm run check. Summarise what changed for existing callers (should be: nothing).

**Safety net, in order:** contract tests written first → additive props with old defaults → full `npm run check`
(tokens, audit, drift, lint, types, tests) → PR with CI and a Storybook preview → a person merges.
For renames, the codemod (`npm run rename-token`) moves usages and leaves a deprecated alias.

---

## Limits worth saying out loud

- The Small size came from frame geometry only (the Figma MCP limit ran out). The spec marks it; a designer should confirm.
- AI-written tests prove what the agent thought the behaviour should be. A person still reviews which behaviour is right.
- The drift check compares structure and token values. It does not compare pixels; visual regression would be the next layer.
