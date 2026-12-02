# Figma drift report

Snapshot taken before the Button update (commit 1 of the demo). Shows what the drift check found in the original Button.

## Button

Figma: [1:209454](https://www.figma.com/design/ypoLWW7LJCSD860ZiiTiLJ/Design-system?node-id=1-209454), 320 variants, extracted 2026-12-02.

**40 drift errors.**

| Level | Rule | Finding |
| --- | --- | --- |
| error | missing-prop | Figma "Size" has no `size` prop. |
| error | missing-prop | Figma "Shape" has no `shape` prop. |
| error | missing-prop | Figma Shape=Squared has no `iconOnly` prop. |
| error | missing-prop | Figma Behaviour=Full Width has no `fullWidth` prop. |
| error | missing-prop | Figma State=Loading has no `loading` prop. |
| error | missing-prop | Figma Slots=End icon has no `endIcon` prop. |
| error | missing-token | Size large height: no token `component.button.size.large.height` (Figma: 44px). |
| error | missing-token | Size large paddingInline: no token `component.button.size.large.padding-inline` (Figma: 32px). |
| error | missing-token | Size large fontSize: no token `component.button.size.large.font-size` (Figma: 16px). |
| error | missing-token | Size large fontWeight: no token `component.button.size.large.font-weight` (Figma: 800). |
| error | missing-token | Size large radius: no token `component.button.size.large.radius` (Figma: 12px). |
| error | missing-token | Size large iconSize: no token `component.button.size.large.icon-size` (Figma: 24px). |
| error | missing-token | Size large iconOnlySize: no token `component.button.size.large.icon-only-size` (Figma: 48px). |
| error | not-wired | Size large: no `[data-size="large"]` rule in Button.css. |
| error | missing-token | Size medium height: no token `component.button.size.medium.height` (Figma: 36px). |
| error | missing-token | Size medium paddingInline: no token `component.button.size.medium.padding-inline` (Figma: 24px). |
| error | missing-token | Size medium fontSize: no token `component.button.size.medium.font-size` (Figma: 16px). |
| error | missing-token | Size medium fontWeight: no token `component.button.size.medium.font-weight` (Figma: 800). |
| error | missing-token | Size medium radius: no token `component.button.size.medium.radius` (Figma: 12px). |
| error | missing-token | Size medium iconSize: no token `component.button.size.medium.icon-size` (Figma: 16px). |
| error | missing-token | Size medium iconOnlySize: no token `component.button.size.medium.icon-only-size` (Figma: 40px). |
| error | not-wired | Size medium: no `[data-size="medium"]` rule in Button.css. |
| error | missing-token | Size small height: no token `component.button.size.small.height` (Figma: 36px). |
| error | missing-token | Size small paddingInline: no token `component.button.size.small.padding-inline` (Figma: 16px). |
| error | missing-token | Size small fontSize: no token `component.button.size.small.font-size` (Figma: 14px). |
| error | missing-token | Size small fontWeight: no token `component.button.size.small.font-weight` (Figma: 600). |
| error | missing-token | Size small radius: no token `component.button.size.small.radius` (Figma: 8px). |
| error | missing-token | Size small iconSize: no token `component.button.size.small.icon-size` (Figma: 16px). |
| error | missing-token | Size small iconOnlySize: no token `component.button.size.small.icon-only-size` (Figma: 36px). |
| error | not-wired | Size small: no `[data-size="small"]` rule in Button.css. |
| error | missing-token | Size xsmall height: no token `component.button.size.xsmall.height` (Figma: 28px). |
| error | missing-token | Size xsmall paddingInline: no token `component.button.size.xsmall.padding-inline` (Figma: 12px). |
| error | missing-token | Size xsmall fontSize: no token `component.button.size.xsmall.font-size` (Figma: 14px). |
| error | missing-token | Size xsmall fontWeight: no token `component.button.size.xsmall.font-weight` (Figma: 600). |
| error | missing-token | Size xsmall radius: no token `component.button.size.xsmall.radius` (Figma: 8px). |
| error | missing-token | Size xsmall iconSize: no token `component.button.size.xsmall.icon-size` (Figma: 16px). |
| error | missing-token | Size xsmall iconOnlySize: no token `component.button.size.xsmall.icon-only-size` (Figma: 28px). |
| error | not-wired | Size xsmall: no `[data-size="xsmall"]` rule in Button.css. |
| error | missing-token | Shape rounded radius: no token `component.button.shape.rounded-radius` (Figma: 100px). |
| error | missing-token | Shape iconOnly radius: no token `component.button.shape.icon-only-radius` (Figma: 8px). |
| info | decision | loading-height (accepted, Amit Marathe): Loading keeps the button's size: the label stays in place (hidden) and the spinner sits on top. No layout shift. |
| warning | decision | elevation (needs-designer): Not applied. A shadow this large on every button reads as a card. Needs a designer decision before it ships. |
| info | decision | default-size (accepted, Amit Marathe): When `size` is omitted the button keeps its existing density-driven size (40px comfortable, 32px compact), so current screens do not change. New code should pass a size. |
