# Changelog

## 0.2.0 (unreleased)

### Button: Figma parity
- Added `size` (`large`, `medium`, `small`, `xsmall`), `shape` (`rectangular`, `rounded`), `iconOnly`, `endIcon`,
  `fullWidth` and `loading` / `loadingLabel`, matching the 320 variants in Figma component set 1:209454.
- New tokens in `tokens/component/button-size.tokens.json` (31 tokens, aliased to the font, space and radius scales where Figma had a variable).
- **No breaking changes.** A Button with none of the new props renders the same DOM and the same styles as 0.1.0
  (covered by the "backward compatibility" tests).
- `iconOnly` requires `aria-label` (TypeScript) and warns at runtime when it is missing.
- `loading` keeps focus and size, sets `aria-busy`, and adds "loading" to the accessible name.

### Tooling
- `spec/figma/button.json` and `npm run drift`: checks components against their Figma spec. Added to `npm run check` and CI.
- Button docs page (`Button.mdx`) with generated token and decision tables.
