# Share Studio

*Status: MERGED via PR #531 as `0.14.0` (`53f6d2c2`), stacked on C4 (#530).
This document records the original requirements and provisional decisions for
owner review; the shipped implementation and dated overrides are noted below.*

## Purpose

A premium, mobile-first studio for designing a workout share image. It replaces
the single fixed workout card only at the entry points that already share a
workout; PR cards, run cards and every other share path stay unchanged. The
studio is a creative surface, not a settings form: choose the look, inspect a
live preview, adjust content progressively, then share or download.

## Entry points

- Session recap — **Share workout** (`share-workout-card`).
- History activity detail — **Share** (`share-activity`).

Both open the same managed dialog, close with Back/Escape/Close, and return
focus to the button that opened them. The recap/history surface stays open
underneath.

## Structure

1. **Template picker** (visual first): Summary, Photo, Strength, Minimal,
   Sticker, Detailed. The selected template is announced with `aria-pressed`.
2. **Live preview**: one real canvas at the export size, scaled to fit. The
   canvas accessible name states the session and visible metrics. Multi-page
   designs expose Previous/Next and `Page N of M` (live region).
3. **Aspect ratio**: Story 9:16, Portrait 4:5, Square 1:1.
4. **Colours**: Dark, Light, Accent and Custom presets. Custom exposes
   Background, Text and Highlight colour inputs plus a non-blocking contrast
   warning; only validated hex values are stored.
5. **Content**: title, date, duration, volume, sets, PRs, exercises, muscle map,
   streak, heart rate, logo; exercise detail modes Summary / All exercises /
   Full set breakdown, with 3/5/8/12+ limits only for Summary.
6. **Background photo** (Photo template): local file, zoom, horizontal/vertical
   position, dim and blur. Bytes live in IndexedDB under `share:background`;
   the preferences object never stores image bytes, URLs or paths.
7. **Presets**: bounded saved designs with a name; apply/delete; local only.
8. **Footer**: one primary **Share PNG / Share this page** action and a quiet
   **Download PNG / Download page**; multi-page designs add **Download all
   pages** (ZIP) next to the pager.

## Data and truth rules

- The model is built from the frozen recap/session record, not today's catalogue
  or program. A completed set's stored convention, side data and calculation
  snapshot control the label; legacy sets keep their published legacy meaning.
- Only completed work is drawn. Estimated 1RM, volume, set counts, PR flags and
  muscle credits come from the existing canonical owners; the studio never
  fabricates a PR, streak, heart rate or muscle map.
- Bodyweight work never renders `0 kg`; added/assisted weight keeps its recorded
  basis. Timed and distance rows keep their shape. `each`/`total`, per-side and
  unit conversions are formatted once at display time.
- Summary modes may limit the number of exercises; **All exercises** and **Full
  set breakdown** render every completed exercise in workout order and paginate
  rather than omit. Measurement mode (`kg`/`lb`, `km`/`mi`) follows Settings.
- Adding/clearing content toggles only removes genuine data; it never invents a
  placeholder metric.

## Visual language

Studio tokens only (`css/tokens.css`, `css/brand-consistency.css`,
`css/share-studio.css`): warm paper/charcoal surfaces, teal primary, flat
divider-separated groups, typography-led hierarchy. No gradients, card stacks,
new palette or framework. Touch targets are at least 44px (48px primary);
layouts are checked at 320/390/412, Light and Studio dark, and 200% text.

## Export and sharing

- Export is always the full 1080-wide PNG (Story 1920, Portrait 1350, Square
  1080 tall). The sticker template exports transparency; all other templates
  paint an opaque background.
- **Share** uses the existing `shareImageCanvas` owner: Web Share with a PNG
  file where supported, the Android `FileProvider`/Sharesheet bridge inside the
  bundled WebView, and the existing download service as the fallback.
  `Download` always uses the download service.
- Filenames stay `openhybrid-workout[-N].png`; `Download all pages` produces
  `openhybrid-workout.zip`. Existing caption semantics are preserved through
  `workoutShareCaption`; content choices only hide data the athlete chose to
  hide.
- Android validates the filename, PNG signature/dimensions and size, writes the
  image to a cache folder exposed by a dedicated `FileProvider`, grants
  temporary read access, cleans files older than a day, and refuses untrusted
  origins.

## Persistence

One registered object, `state.settings.shareStudio`, owned by
`js/share/studio-prefs.js`. Boot, backup import and merge normalize the same
bounded contract. Photo bytes are separate. No schema version bump: the field
is additive and every reader normalizes a missing value to defaults.

## Evidence

- `scripts/share-studio-capture.mjs` renders six templates × three aspects,
  photo adjustments, long/mixed/imperial data, pagination and mobile UI;
  inspected captures live in
  [`docs/screenshots/share-studio`](../screenshots/share-studio/README.md).
- Required browser check `scripts/share-studio-browser-check.mjs` covers the
  recap entry, canvas sizes, PNG/ZIP downloads, paging, presets, focus/Back and
  320/200% layout.
- Node tests: `tests/share_studio_model.test.js`,
  `tests/share_studio_prefs.test.js`, `tests/share_studio_render.test.js`.

## Confirmed decisions and defaults (owner decision, 19 December 2026)

- Copy: "Share PNG" / "Download PNG" on a single page, "Share this page" /
  "Download page" when paginated, "Download all pages" for the ZIP.
- **Owner-confirmed shipped defaults:** Template **Summary**, Aspect
  **Portrait (1080×1350)**, Theme **Dark**, all content toggles **on**, and
  Exercise detail mode **All exercises**. These are the values
  `defaultShareStudioPrefs()` has shipped since the feature merged; the owner
  decided to retain them. This document is reconciled to match that shipped
  behaviour — **no runtime default or stored preference change is part of this
  reconciliation**. Reopening restores the stored template/aspect/content.
  (The original provisional review note proposed Story 9:16 and Summary detail
  up to five exercises; that never-shipped default is superseded by the
  owner-confirmed defaults above, resolving `V1-SHARE-DEFAULT-DRIFT`.)
- Photo template starts with 35% dimming, no blur and a centred crop and stores only the
  latest photo (one local background at a time).
- Presets are device-local and bounded; importing a full library keeps local
  presets and reports the omitted imported names rather than silently dropping
  either side.
