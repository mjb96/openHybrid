# Share Studio — screenshots and exported images

Generated from the real app bundle with the deterministic fictional synthetic
athlete only by
[`scripts/share-studio-capture.mjs`](../../../scripts/share-studio-capture.mjs).
No real athlete data, accounts or network services are involved. Photo captures
use a generated local image; nothing is uploaded.

Every image below was opened and inspected after rendering. The claims are
asserted by the required browser check
[`scripts/share-studio-browser-check.mjs`](../../../scripts/share-studio-browser-check.mjs)
(recap entry, template/aspect canvas sizes, PNG + multi-page ZIP downloads,
presets across reopen, Escape/Back focus return, 320/200%-text layout) and by
the Node tests `tests/share_studio_model.test.js`,
`tests/share_studio_prefs.test.js` and `tests/share_studio_render.test.js`.

## Reproduce

```sh
node scripts/share-studio-capture.mjs
```

## Captures

| Surface / state | Capture |
| --- | --- |
| Summary — Story 9:16 | [summary-story.png](summary-story.png) |
| Photo — Portrait 4:5 | [photo-portrait.png](photo-portrait.png) |
| Strength — Square 1:1 | [strength-square.png](strength-square.png) |
| Minimal — Story 9:16 | [minimal-story.png](minimal-story.png) |
| Transparent sticker — Story 9:16 | [sticker-story.png](sticker-story.png) |
| Detailed breakdown — Portrait 4:5 | [detailed-portrait.png](detailed-portrait.png) |
| Long mixed-shape session, imperial (`lb`, ft, timed/carry rows) | [edge-long-mixed-lbs.png](edge-long-mixed-lbs.png) |
| Full-set pagination — pages 1–5 | [pagination-1-of-5.png](pagination-1-of-5.png) … [pagination-5-of-5.png](pagination-5-of-5.png) |
| Photo crop, dim and blur | [photo-crop.png](photo-crop.png), [photo-dim-blur.png](photo-dim-blur.png) |
| Sticker alpha (transparent corner) | [sticker-transparency.png](sticker-transparency.png) |
| Studio — 320 Light / dark | [ui-320-light.png](ui-320-light.png), [ui-320-dark.png](ui-320-dark.png) |
| Studio — 390 Light / dark | [ui-390-light.png](ui-390-light.png), [ui-390-dark.png](ui-390-dark.png) |
| Studio — 412 dark | [ui-412-dark.png](ui-412-dark.png) |
| Studio — 390 / 320 at 200% text | [ui-390-dark-200.png](ui-390-dark-200.png), [ui-320-dark-200.png](ui-320-dark-200.png) |
| Studio — photo panel | [ui-photo.png](ui-photo.png) |

`report.json` records the exported width, height, corner alpha and byte size of
every PNG from the run.

## What the captures show

- Six visually distinct templates, each at Story, Portrait and Square, always
  painted at the full export size (1080 wide; 1920/1350/1080 tall).
- The sticker template leaves the canvas transparent; other templates paint an
  opaque corner.
- Real workout data only: completed sets, copied volume, set counts, heart-rate
  average, PR names and the body map appear only where the recap has genuine
  data. Fractional page counts and set rows are paginated, never dropped.
- Divider → section heading → first exercise stay together across a page break.
- Long names wrap inside the measured column; `kg`/`lb`, per-hand/total and
  timed/carry shapes keep their recorded convention and never add invented
  tonnage.
- Photo controls (zoom, position, dim, blur) change the exported pixels; the
  photo is stored locally in IndexedDB, never in the preferences object.
- Mobile layouts hold 44px targets and avoid sideways overflow at 320/390/412,
  including 200% text in both Studio themes.
