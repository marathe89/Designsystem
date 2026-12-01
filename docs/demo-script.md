# 3-minute demo script

Record this once; keep a live version ready in case the panel asks.

**Setup (before recording):** `npm install`, `npm run storybook` running, Claude Code open in the repo with the
Storybook MCP server connected (`.mcp.json`).

## 0:00 – 0:30 · The starting point
- Show `legacy/figma-variables.json` next to the Figma variables panel: "These are the real Aderant variables."
- Run `npm run migrate:figma && npm run tokens`. Open `build/tokens.manifest.json` and find `color.primary.main`:
  its value, its dark value, its alias, and the Figma variable it came from.

## 0:30 – 1:00 · What Figma never told us
- Run `npm run audit:report`. Open `docs/audit-report.md`: 46 issues.
- In Storybook, switch the toolbar to Dark: white background, invisible primary buttons.
  "This is what 22 placeholder values look like. Figma showed them as finished."

## 1:00 – 2:15 · An agent builds a component, and the build checks it
Prompt Claude Code:

> Add an Alert component (info, success, warning, error) with a title, body and optional dismiss button.
> Follow CLAUDE.md and the add-component skill.

Point out, as it works:
- It reads `CLAUDE.md` and the skill, queries Storybook MCP for existing components, and reuses `Button`.
- It looks tokens up in the manifest instead of inventing them.
- It runs `npm run check`.

**Show a gate firing.** If the agent's output is clean, add the mistake an agent typically makes and rerun:

```css
/* in Alert.css */
.ds-alert { border-left: 4px solid #1379ce; }
```

`npm run lint` fails twice: stylelint (raw hex, hard-coded width) and the message tells you which token to use.
Also try `var(--ds-color-aderant-blue-2-500)`: `lint:usage` rejects the palette colour and asks for a semantic token.
Also try adding a token with a dark value of `#FFFFFF`: `npm run audit` fails with a NEW dark-placeholder issue.

## 2:15 – 2:45 · A safe rename
```bash
npm run rename-token -- component.button.primary-disbale component.button.primary-disabled
npm run check
```
- The typo is fixed, a deprecated alias stays for other teams, the button CSS is updated, and the audit
  reports the naming issue as fixed.

## 2:45 – 3:00 · Close
"Same system, same governance. The difference is that the rules are written down where an agent can read them,
and the build enforces them for people and agents alike. People still decide what the system means."
