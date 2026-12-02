# Aderant design system: from Figma-first to an agent layer

The same design system, built two ways.

- **Then (2024, Figma-first):** I led the Aderant design system as Principal Designer and UX Lead.
  It had 106+ components, three-tier tokens as Figma variables, MUI as the base, Supernova docs and Storybook demos.
  Values lived in Figma and engineers re-typed them into code.
- **Now (this repo):** the same Aderant tokens and components, with tokens in code (DTCG),
  React components on accessible primitives, and an **agent layer**: written rules, a machine-readable
  manifest, MCP servers and CI checks. Coding agents can build with the system, and the build stops
  them when they drift.

The tokens here are the real Aderant variables, exported from the Figma library through the Figma MCP server
on 2026-12-01 ([`legacy/figma-variables.json`](legacy/figma-variables.json)).

![Aderant buttons rebuilt on tokens](docs/img/button-light.png)

## Traditional vs agent layer

| | Traditional (Aderant, Figma-first) | Agent layer (this repo) |
| --- | --- | --- |
| **Source of truth** | Figma variables. Code copies them by hand | `tokens/*.tokens.json` (DTCG). Figma reads from code |
| **Token tiers** | Primitive, semantic, component in Figma collections | Same three tiers, plus a density tier. Every token links back to its Figma variable (`$extensions.com.figma`) |
| **Theming** | Base and Dark modes in Figma; Dark left half-finished | Light and dark files with identical keys; the audit fails on placeholder values |
| **Density** | None | `[data-density="compact"]` swaps control and tab sizes |
| **Components** | MUI customised in Figma; engineers rebuilt them in 3 stacks | React on Radix primitives, styled only with `--ds-*` tokens |
| **Docs** | Supernova pages + 25 videos, written by hand | Storybook docs next to the code; served to agents over MCP |
| **Governance** | Propose → Review → Approve → Document → Release, run by people | Same process, plus automated gates on every PR: token audit, stylelint, token-usage check, axe tests |
| **Finding problems** | Visual review in Figma | `npm run audit` found 46 issues in minutes (see below) |
| **Renaming a token** | Edit in Figma, announce on Slack, hope every team updates | `npm run rename-token`: moves it, leaves a deprecated alias, updates usages |
| **Working with AI** | Not possible: no machine-readable rules | `CLAUDE.md` rules, `add-component` skill, token manifest, Storybook and Figma MCP servers |

More detail: [docs/traditional-vs-agent-layer.md](docs/traditional-vs-agent-layer.md).

## What the audit found in the Figma tokens

Running the audit on the migrated tokens found **46 issues** that were never flagged as errors in Figma.
Full list: [docs/audit-report.md](docs/audit-report.md).

| Rule | Count | Example |
| --- | --- | --- |
| dark-placeholder | 22 | `component.button.primary` is `#3472AF` in light but `#FFFFFF` in dark |
| foreign-palette | 14 | Dark `color.primary.main` borrows Encora's `Purple/300` |
| contrast | 8 | Warning badge: white on `#FFA000` is 2.04:1 (AA needs 4.5:1) |
| duplicate-source | 1 | `text/primary` defined by both Color Tokens (`#333333`) and the MUI palette (`#000000DE`) |
| naming | 1 | `primary-disbale` (typo of "disable") |

The result of the dark-mode placeholders, rendered straight from the original tokens:

![Dark mode as it was in Figma: white background, invisible primary buttons](docs/img/button-dark-legacy.png)

These are recorded in [`tokens/audit-baseline.json`](tokens/audit-baseline.json) as known debt.
**CI fails on any new issue**, so the debt is visible but cannot grow, whether a person or an agent adds it.

## How it fits together

```
Figma library ──(Figma MCP export)──▶ legacy/figma-variables.json
                                          │  scripts/figma-to-dtcg.mjs (one-time migration)
                                          ▼
                        tokens/  (DTCG: primitive · semantic · component · density)
                                          │  scripts/build-tokens.mjs (Style Dictionary v5)
              ┌───────────────────────────┼─────────────────────────────┐
              ▼                           ▼                             ▼
   build/css/tokens.css        build/tokens.manifest.json        build/js/tokens.js
   (:root, [data-theme],       (every token: CSS var, tier,
    [data-density])             light/dark value, alias,
              │                 Figma source, deprecation)
              ▼                           │
   src/components (React + Radix)         │  read by coding agents
              │                           ▼
              └──▶ Storybook ──(MCP /mcp)──▶ Claude Code / Cursor ◀── CLAUDE.md rules + skills
                                                      │
                                                      ▼
                              npm run check: audit · stylelint · usage · types · tests (axe)
```

## The agent layer

| Piece | File | What it does |
| --- | --- | --- |
| Rules | [`CLAUDE.md`](CLAUDE.md), [`AGENTS.md`](AGENTS.md) | Tiers, naming, what components may use, how to rename, what "done" means |
| Skill | [`.claude/skills/add-component`](.claude/skills/add-component/SKILL.md) | Step-by-step for adding a component the system's way |
| Manifest | `build/tokens.manifest.json` | Agents look tokens up instead of guessing names |
| MCP | [`.mcp.json`](.mcp.json) | Storybook MCP (component docs and stories) and Figma MCP |
| Figma spec + drift check | [`spec/figma/`](spec/figma), [`scripts/check-figma-drift.mjs`](scripts/check-figma-drift.mjs) | Records each component's Figma variants and sizes; fails the build when code and design disagree |
| Token audit | [`scripts/audit-tokens.mjs`](scripts/audit-tokens.mjs) | Broken aliases, dark placeholders, foreign palettes, duplicates, naming, WCAG contrast |
| CSS lint | [`.stylelintrc.json`](.stylelintrc.json) | No hex, colour functions or hard-coded sizes in component CSS |
| Usage check | [`scripts/check-token-usage.mjs`](scripts/check-token-usage.mjs) | Unknown tokens, palette colours used directly, deprecated tokens |
| Codemod | [`scripts/codemods/rename-token.mjs`](scripts/codemods/rename-token.mjs) | Rename with a deprecated alias, so migration is incremental |
| CI | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Runs all of the above on every pull request |

## Components

| Component | Built on | Notes |
| --- | --- | --- |
| Button | native `<button>` | 5 colour roles × 3 appearances × 4 sizes, rectangular/rounded, icon-only, loading, full width. Matches all 320 Figma variants ([drift report](docs/drift-report.md)) |
| Tabs | Radix Tabs | Line indicator, horizontal and vertical, badge slot with screen-reader wording |
| Badge | `<span>` | 5 statuses from the Aderant status tokens; `srLabel` for counts |

| Comfortable | Compact |
| --- | --- |
| ![Tabs, comfortable density](docs/img/tabs.png) | ![Tabs, compact density](docs/img/tabs-compact.png) |

## Run it

```bash
npm install
npm run check        # tokens + audit + lint + typecheck + tests
npm run storybook    # http://localhost:6006 (MCP at /mcp). Use the toolbar for theme and density.
```

| Script | Does |
| --- | --- |
| `npm run migrate:figma` | Re-run the Figma → DTCG migration |
| `npm run tokens` | Build CSS, JS and the agent manifest |
| `npm run audit` | Token audit (exit 1 on new issues) |
| `npm run audit:report` | Write `docs/audit-report.md` |
| `npm run drift` | Figma drift check (components vs `spec/figma`) |
| `npm run lint` | stylelint + token-usage check |
| `npm run rename-token -- <old> <new>` | Safe token rename |

## Demo

**AI across the component lifecycle** (Button, Figma to production, 7 steps): [docs/ai-lifecycle-demo.md](docs/ai-lifecycle-demo.md).
The prompts and rules behind each step: [docs/ai-playbook.md](docs/ai-playbook.md).

A 3-minute walkthrough of an agent adding a component, the build catching its mistake, and a safe rename:
[docs/demo-script.md](docs/demo-script.md).

---

The Aderant token values and component designs are shared with permission. Built by [Amit Marathe](https://www.amitmarathe.com), with Claude Code.
