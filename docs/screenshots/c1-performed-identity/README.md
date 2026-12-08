# C1 · Performed-set identity

Real Chromium captures from the C1 implementation at 390 px (and 320 px at
200% text). The fixture is synthetic: two performed barbell sets and one
unstarted exercise on Thursday of an active `hybrid_engine` week.

| Image | What it shows |
| --- | --- |
| `alternative-action-light-390.png` | A completed exercise offers **+ Alternative**, not a plain Swap. The two performed `Incline Barbell Press` rows remain exact. |
| `alternative-sheet-light-390.png` | The same picker in alternative mode: it names the two performed sets it will keep and adds the alternative for remaining work. |
| `alternative-source-after-light-390.png` | After adding **Barbell Bench Press** as the alternative, the performed `Incline Barbell Press` rows are still `60×8` and `62.5×8` under the original exercise. |
| `alternative-result-light-390.png` | The alternative is a separate, unstarted card (`Target: 2 × 8`) beside the performed exercise; the source header still reads `2/4`. |
| `swap-sheet-dark-390.png` | An unstarted exercise keeps the **Swap** path. The copy states that the replacement's own target applies and performed sets never move. |
| `swap-carry-result-dark-390.png` | Swapping an unstarted press to **Farmer Carry** produces distance fields and no rep or prior-load targets. |
| `alternative-sheet-light-320-200.png` | The alternative decision reflows at 320 px / 200% text with no horizontal document overflow and a 44 px close control. |

The focused browser check
[`scripts/c1-performed-identity-browser-check.mjs`](../../../scripts/c1-performed-identity-browser-check.mjs)
drives the same states and asserts performed identity, Cancel with zero writes,
reload persistence, the absent re-seeded blueprint lift, the carry shape and the
320/200% layout.
