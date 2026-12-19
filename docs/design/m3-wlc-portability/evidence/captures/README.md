# M3 inspected captures

Real Chromium captures from `scripts/m3-logging-portability-browser-check.mjs`
with deterministic synthetic fixture data only (no real athlete data). Nine
captures at 390×1000 Light and 320×760 Studio dark at 200% text were opened and
inspected during implementation; the visual review fixed hidden independent-side
completion checks (`opacity: 1` on the checked sibling) and a misleading
`total reps` sub-hint on independent rows.

| File | Surface | What was checked |
| --- | --- | --- |
| `01-exercise-convention-settings.png` | Exercise settings | Convention section, pair/combined controls, summary `kg total`, plain-language example, reset action, Studio modal styling. |
| `02-set-options-rest-tempo-duplicate.png` | Set options | Grouped actions, effective rest scope/source text, tempo/duplicate/insert controls, bilateral hides Separate L/R. |
| `03-independent-sides-settings.png` | Exercise settings | Unilateral per-side/laterality/side-unit/Separate L/R controls and explanation. |
| `04-independent-sides-partial.png` | Active workout row | Compact expanded L/R rows, partial marker, left tag highlighted, no misleading hint, 44px controls. |
| `05-independent-sides-complete.png` | Active workout row | Both visible teal completion checks, 760 kg volume, 2/3 sets, rest timer, swipe-delete markup present. |
| `06-history-correction-preview.png` | Saved workout editor | Convention correction selected and inline `Volume 1320 kg → 820 kg · Loading convention corrected for this day only` preview visible. |
| `07-training-context-sheet.png` | Settings options sheet | Range/detail/format controls, 13 inclusion groups (notes off), inline invalid-range message, download/copy actions. |
| `08-plan-paste-preview.png` | Plans paste preview | Normalization preview before write, explicit Import plan/Cancel, Studio light modal rendering. |
| `09-training-context-320-dark-200pct.png` | 320 dark 200% sheet | No horizontal overflow, sheet fits viewport, scrollable controls readable. |

The browser check also asserts 320px dark 200% geometry (`scrollWidth <=
clientWidth + 1`, sheet width ≤ viewport) and exercises markdown/schema
downloads, AI prompt copy status, paste/routine cancel zero-write behavior and
routine export content/privacy.
