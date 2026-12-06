# PL9 — plan editor evidence

Rendered from the real Plan editor with the repository's synthetic athlete
fixture. Before captures use `main` at `2908479`; after captures use the PL9
branch. Both runs use the same fixture, clock, viewport and theme settings.

## Before / after

| Scenario | Before | After | Codex proposal |
| --- | --- | --- | --- |
| 320 Light | [Before](before-plan-editor-light-320.png) | [After](after-plan-editor-light-320.png) | — |
| 320 Studio dark | [Before](before-plan-editor-dark-320.png) | [After](after-plan-editor-dark-320.png) | [Proposal](../design-review-2026-12-05/proposal-plans-dark-320.png) |
| 390 Light | [Before](before-plan-editor-light-390.png) | [After](after-plan-editor-light-390.png) | [Proposal](../design-review-2026-12-05/proposal-plans-light-390.png) |
| 390 Studio dark | [Before](before-plan-editor-dark-390.png) | [After](after-plan-editor-dark-390.png) | — |
| 412 Light | [Before](before-plan-editor-light-412.png) | [After](after-plan-editor-light-412.png) | — |
| 412 Studio dark | [Before](before-plan-editor-dark-412.png) | [After](after-plan-editor-dark-412.png) | — |
| 320 Light, 200% text | [Before](before-plan-editor-light-320-200.png) | [After](after-plan-editor-light-320-200.png) | — |
| 320 Studio dark, 200% text | [Before](before-plan-editor-dark-320-200.png) | [After](after-plan-editor-dark-320-200.png) | — |
| 390 Light, 200% text | [Before](before-plan-editor-light-390-200.png) | [After](after-plan-editor-light-390-200.png) | — |
| 390 Studio dark, 200% text | [Before](before-plan-editor-dark-390-200.png) | [After](after-plan-editor-dark-390-200.png) | — |
| 390 Light, long name | [Before](before-plan-editor-long-name-light-390.png) | [After](after-plan-editor-long-name-light-390.png) | — |
| 320 Studio dark, long name | [Before](before-plan-editor-long-name-dark-320.png) | [After](after-plan-editor-long-name-dark-320.png) | — |

## What changed

- The dark gradient identity card is gone. **Edit plan** is the semantic h1,
  followed by a visible **Plan name** label and a one-row-minimum textarea on
  `--surface-2` with `--border-strong` and `--radius-md`.
- **Focus** and **Length** are labelled fields on the same surface. They keep
  the 8rem Length track at 390/412 and stack at 320/360 or under 200% text,
  where the 8rem track no longer leaves readable space.
- The three summary pills are one line of plan facts. The active-plan block is
  quiet canvas copy: **Active plan** in `--accent-text` above **Changes apply to
  workouts you haven’t started.**
- A 1px `--divider` rule separates the identity from the existing Week,
  Progression and Checks anchors, which remain 44px and wrap as a group when
  enlarged.
- The existing Back control, save status, validation, autosave owner, plan
  shape, reconciliation and routes are unchanged.

## Comparison with the Codex proposal

The information order, field surfaces, labels, type scale, spacing and rule
match the proposal at 390 Light and 320 Studio dark. The current Back pill and
the existing Week heading helper copy are retained because the approved
specification keeps those existing components; the proposal draws simplified
illustrative chrome. The facts line reflects this fixture (**3 strength days ·
2 run days · 9 exercises**); the proposal's **4 · 1 · 12** is illustrative copy
for the same model-driven line.

## Measured evidence

- No horizontal overflow at 320/390/412 or at 200% text; every section anchor
  is 44px and every editor control is at least 44px in the browser check.
- Long 59-character names wrap to 88px at 320 and 65px at 390; an unbroken
  70-character name wraps to 133px at 320 with no horizontal scrolling.
- At 200% text a long name grows to 200–245px, labels stay visible, and Focus
  and Length stack at both 320 and 390.
- AA contrast on the field surface: name 12.67:1, placeholder 5.76:1,
  label/status 8.24:1, active-plan label 12.51:1. The same ratios hold in
  Light and Studio dark.

Reproduce with:

```sh
node scripts/pl9-plan-editor-screenshots.mjs
```
