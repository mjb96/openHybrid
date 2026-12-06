# PL9 — Bring the plan identity form into Studio

**Status** IMPLEMENTED — OWNER REVIEW · **Base** main `2908479` · **Date** 6 December 2026 (Sydney)

**Owner** OpenCode · **Reviewer** Codex and product owner · **Roadmap** §22, §26.9

## Objective and scope

I want to name my programme, see which plan I’m editing and understand what an edit affects. At 412 px in Light, the plan title, Focus and Length rendered dark against a dark gradient. At 320 px in Studio dark, the single-line name clipped and the coloured summary pills used a second visual language. Creation and target editing themselves worked. On the fixture I created “Review Strength Block” and changed Saturday bench from 3 × 5 to 4 × 5.

This slice covers the editor identity section, its top bar and the transition to the existing Week section. Keep the current Create sheet, Week/Progression/Checks anchors, day editor and target sheet. Local autosave semantics, plan shape, activation/reconciliation, routes and storage stay with the existing owners.

## Before and after

| Today | Proposed |
| --- | --- |
| Dark gradient panel in both themes, with low visibility for Light inputs. | Flat Studio canvas, semantic field surfaces and visible labels in both themes. |
| Title looks like an unlabelled heading and clips at 320. | One wrap-capable labelled field, with a two-line long name and room to edit. |
| Summary pills and active-plan block create a tall second header. | One text line of plan facts and one short active-plan note. Week anchors follow. |

[Visual board](../mockups/studio-design-review.html#plans) · [Light and Studio dark captures](../screenshots/design-review-2026-12-05/README.md) · [Studio Plans reference](../screenshots/studio-light-plans.png)

```text
[‹ Plans]                      Saved on this device   +44px header
Edit plan                                              h1 (2rem)
Plan name
┌──────────────────────────────────────────────────┐
│ Synthetic Hybrid Build                          │   48px min / wraps
└──────────────────────────────────────────────────┘
Focus                               Length
[Hybrid strength and running      ] [8   ] weeks       44px min
4 strength days · 1 run day · 12 exercises              wraps at spaces
Active plan
Changes apply to workouts you haven’t started.         existing safety meaning
──────────────────────────────────────────────────     16px / quiet rule
[Week]         [Progression]          [Checks]          existing anchors
Your week
```

## Layout, exact copy and actions

- Keep the existing editor outer width and 16 px gutter. Use the current 44 px Back control with visible **Plans** and existing Back destination, and existing right-aligned **Saved on this device** status. At narrow/large text the status wraps and can take a second row. Preserve any existing error status and status semantics. Keep **Saving on this device…** while the write is pending. Keep **Couldn’t save on this device — finish setup or free up storage** when the write returns false and **Couldn’t save — try again** when it rejects.
- Start the identity region with **Edit plan**, a semantic h1 at `2rem/1.1/800`, tracking `-.04em`, and 12 px gap to the **Plan name** label. Swap the single line name input for a one-row minimum autosizing textarea (48 px minimum, 10 px vertical and 12 px inline padding, `1.125rem/1.25/750`), labelled with a visible `label for`. Preserve the existing id and `data-action`. Keep the value one logical line (strip pasted newline sequences to a single space before the same name mutation). On Enter commit/blur under the existing input/change contract, with no newline saved. Apply the same 70-char cap. While editing, resize before scroll placement, preserve caret/focus and avoid a full editor repaint on each keystroke. Use the existing empty-name persistence behaviour and **Plan name** placeholder. Wrap long unbroken strings visually.
- Use `--bg` behind the identity region, no enclosing card, shadow or border. Name, Focus and numeric input use `--surface-2`, `--border-strong`, `--radius-md`, `--text` and visible `--focus-ring`. Place **Focus** and **Length** 12 px below the name. Use a `minmax(0,1fr) 8rem` grid, 12 px gap, with stack at a content width of 22rem or less. Keep the existing Focus placeholder **e.g. Strength + 10K**, 80-char limit, numeric length validation (1–52), accessible name **Plan length in weeks**, and adjacent **weeks** unit. Secondary controls min 44 px, `.875rem` value, labels `.8125rem/650`, line 1.3 and 4 px above fields.
- Put `{N} strength day(s) · {N} run day(s) · {N} exercise(s)` in one wrapping `.8125rem` line, with existing model values and correct singular handling, 12 px below fields. Active plans alone show **Active plan** in `--accent-text` `.8125rem/700` above **Changes apply to workouts you haven’t started.** Use plain `--text-2` on canvas, no tinted box, with sentence wrapping. Use 12 px gap above the note and 16 px below before a thin divider. Provide 12 px between divider and existing section anchors. Keep **Week**, **Progression**, **Checks** as scroll links. On day push, keep the recorded origin/focus and current Week return.
- Inputs on blank, duplicated, inactive and active plans use the same layout. Preserve the current editor error/validation presentation and reconcile rules. At 200% text anchors may wrap as a group, with every label visible and at least 44 px tall. Use the existing mobile keyboard viewport behaviour and never hide required name or status below another header.

## Component and token reuse

| Existing component | Studio tokens to reuse |
| --- | --- |
| `.program-editor__topbar`, `.program-editor__back.subview-back-btn`, `#builderSaveStatus` | `--text-2` for save status, `--focus-ring`, `--space-3` and `--touch-target` for the existing Back control. |
| `.program-editor__hero`, `#programEditorTitle`, `.program-editor__details-grid` and `.program-editor__weeks-input` | `--bg` canvas, `--surface-2` fields, `--text` values, `--text-2` supporting copy and labels, `--border-strong`, `--radius-md`, `--focus-ring`. Retain the shared `--font-heading` and `--font-body`. |
| `.program-editor__summary`, `.program-editor__active-note` and `.program-editor__section-nav` / `.program-editor__section-link` | `--accent-text` active plan label, `--text-2` facts, `--divider`, `--space-1`, `--space-2`, `--space-3`, `--space-4` for existing gaps and `--touch-target` for anchors. |

Use the shared [Studio system](../../DESIGN_SYSTEM.md) and [tokens](../../css/tokens.css).

## Source, data and acceptance

`js/program_builder.js` (`renderPlanHero`, save status and input delegation), `css/programs.css` (`.program-editor__*`, remove the Light hero gradient rule and scope of shared field literals), `js/programs/editor-model.js` (summary and validation), `js/programs/editor/prescriptions.js` and `js/engine.js` (existing target owners). No model calculation or persistence change is required. If the existing delegated save targets only `input`, extend the selector to support the name textarea through the same dispatch, with no parallel save path.

| Criterion | Given / when / then | Evidence required |
| --- | --- | --- |
| AC1 | Open active and blank editor at 390 Light, then Studio dark. Name, Focus and Length read clearly with real contrast. Blank and active render the correct status and no gradient. | Before/after screenshots and AA measurements of field text, placeholders, labels, focus and status. Check Slate/Forest/Ember. |
| AC2 | At 320/390/412 and 320/390 at 200%, type or paste a 70-character name including multiple words, and test an unbroken name. Name wraps, caret remains visible and no content or controls overflow. Focus and Length stack when required. | `scripts/program-editor-browser-check.mjs` with field geometry and real keyboard input, Tab and reload. Run `npm run contrast:audit`. |
| AC3 | Start blank, rename, edit one day’s target, return to Plans and reopen. Values persist through the same owner. Edit the active plan and confirm its started/finished rows and history are byte-identical while untouched prescriptions reconcile as before. | Extend `scripts/program-editor-browser-check.mjs`. Run `tests/program_editor.test.js`, `tests/program_editor_sync.test.js`, `scripts/program-preview-consistency-browser-check.mjs`. |
| AC4 | Open Week, Progression and Checks, enter a day, open/cancel target, use Week and browser Back. Existing navigation and disclosures behave as before. Invalid Length and actual save failure keep their existing validation/persistence outcome. | Real clicks and Back with focus evidence, target draft/cancel and saved-state assertions. |

Apply the shared implementation gate in the [review index](studio-athlete-review.md#implementation-gate).

## Implementation evidence

Before/after captures at 320/390/412 in Light and Studio dark, with 200% text
and long names, are in
[docs/screenshots/pl9-plan-editor](../screenshots/pl9-plan-editor/README.md).
The browser contract is `scripts/program-editor-browser-check.mjs`.
