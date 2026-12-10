# W4b — Input and Settings polish

Synthetic athlete/config, pinned clock. Before captures come from W4a
`9581b067`; after captures come from the W4b branch.

## Exercise picker at 320/200%

| | Before | After |
| --- | --- | --- |
| Filters | two columns; “All mus…”, “All mov…”, “All equi…” | one full-width column: “All muscles”, “All movements”, “All equipment” |
| Exercise names | single-line ellipsis (“Barbe…”, “Band Ches…”) | wrap in full (`Barbell Bench Press`) |
| Footer | “Browse the whole library” clipped behind the custom-add row | complete title and subtext inside the sheet; custom-add row fully visible |
| Star/info | stretched into tall bars by wrapped rows | 44×44 centred targets |
| Result list | 0 horizontal overflow | keeps its own scroll area; 0 horizontal overflow |

## Threshold pace in miles

| | Before | After |
| --- | --- | --- |
| Distance unit Mi, canonical 270 s/km | field `4:30`, no unit | field `7:15` with explicit `/mi` |
| Aria | “Threshold pace” | “Threshold pace in minutes per mi” |
| `8:03 /mi` entry | stored as 483 s | stores **300 s/km** and renders **5:00 /km** |
| Repeated km↔mi switches | no unit feedback | display/parse round trips keep **270 s** |
| Invalid `4.30` | rejected but ambiguous | rejected; storage remains 300 s |
| Unit suffix contrast | — | Light **5.98:1**, Studio dark **7.21:1** |

## Rest presets

| | Before | After |
| --- | --- | --- |
| Standard values loaded | no chip highlighted | **Standard** uses the shared `is-selected` treatment and `aria-pressed="true"` |
| Efficient selected | no visible/ARIA state | Efficient is the only selected preset |
| Custom 2:15 | no preset state | all presets unselected with `aria-pressed="false"` |
| Reset / reload | not asserted | Standard returns after reset and reload |

## Files

- `before/exercise-picker-320-200-light.png` / `after/…`
- `before/exercise-picker-320-200-dark.png` / `after/…`
- `before/threshold-pace-mi-light.png` / `after/…`
- `before/threshold-pace-mi-dark.png` / `after/…`
- `before/rest-presets-light.png` / `after/…`
- `before/rest-presets-dark.png` / `after/…`
- `geometry.json` per side

## Contracts

- `exercise-picker-browser-check` now covers the 320/200% reflow, complete
  footer/custom-add, wrapped names, 44 px star/info, list scrolling and no
  overflow while retaining search, filter, selection and detail behavior.
- `settings-nav-browser-check` covers km/mi display, canonical storage,
  repeated switching, invalid input, reset/reload and exact preset selection.
- `pace_unit` unit tests cover conversion, round trips, bounds and invalid input.
- `c1-performed-identity`, `active-program-edit` and `finish-review` remain green.
- `contrast-audit` measured all five modes with 0 P0/P1/P2.

No schema, metric owner, navigation or Android contract changed.
