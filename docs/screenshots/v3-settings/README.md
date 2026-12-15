# V3 Settings directory — before and after evidence

Generated from the real app bundle with the deterministic fictional athlete in
[`scripts/v3-settings-capture.mjs`](../../../scripts/v3-settings-capture.mjs).
No real athlete data, accounts or network services are involved. Light and
Studio dark use the shipped theme tokens; the same script captured the baseline
on `main` at `3061273caf85c958b68430651c80bd0d4b5ab98a` before any production
edit.

## Reproduce

```sh
# baseline (from the parent commit / worktree)
node scripts/v3-settings-capture.mjs --out docs/screenshots/v3-settings/before

# candidate
node scripts/v3-settings-capture.mjs --out docs/screenshots/v3-settings/after
```

The candidate carousel includes every captured image. Key pairs:

| Surface / state | Before (main `3061273c`) | After (V3) |
| --- | --- | --- |
| Landing, 390 Light | [before](before/landing-390-light.png) | [after](after/landing-390-light.png) |
| Landing, 390 Studio dark | [before](before/landing-390-dark.png) | [after](after/landing-390-dark.png) |
| Landing, 412 Light / dark | [412 Light](before/landing-412-light.png) · — | [412 Light](after/landing-412-light.png) · [412 dark](after/landing-412-dark.png) |
| Landing, 1440 Light | [before](before/landing-1440-light.png) | [after](after/landing-1440-light.png) |
| Landing, 1440 Studio dark | [before](before/landing-1440-dark.png) | [after](after/landing-1440-dark.png) |
| Landing, 320 Light / 390 Light 200% / 320 dark 200% | [320](before/landing-320-light.png) · [390-200](before/landing-390-light-200.png) · [320 dark 200](before/landing-320-dark-200.png) | [320](after/landing-320-light.png) · [390-200](after/landing-390-light-200.png) · [320 dark 200](after/landing-320-dark-200.png) |
| Search `backup`, 390 Light | [before](before/search-backup-390-light.png) | [after](after/search-backup-390-light.png) |
| Search `rest`, 390 dark | [before](before/search-rest-390-dark.png) | [after](after/search-rest-390-dark.png) |
| Search `theme`, 1440 dark | [before](before/search-theme-1440-dark.png) | [after](after/search-theme-1440-dark.png) |
| Search empty state, 390 Light | [before](before/search-empty-390-light.png) | [after](after/search-empty-390-light.png) |
| Athlete category / Profile entry, 390 Light | — | [after](after/category-athlete-390-light.png) |
| Training category, 390 Light / 1440 dark | — | [390 Light](after/category-training-390-light.png) · [1440 dark](after/category-training-1440-dark.png) |
| Personalisation category, 390 Light | — | [after](after/category-personalisation-390-light.png) |
| Notifications & integrations, 390 dark / 320 dark 200% | — | [390 dark](after/category-notifications-390-dark.png) · [320-200%](after/category-notifications-320-dark-200.png) |
| Data & storage category, 390 Light | — | [after](after/category-data-storage-390-light.png) |
| App & support category, 320 Light 200% / 390 dark | — | [320-200%](after/category-app-390-light.png) · [390 dark](after/category-app-support-390-dark.png) |
| Profile panel, 390 Light / 390 dark / 1440 Light | [Light](before/profile-390-light.png) · [dark](before/profile-390-dark.png) · [1440](before/profile-1440-light.png) | [Light](after/profile-390-light.png) · [dark](after/profile-390-dark.png) · [1440](after/profile-1440-light.png) |
| Workout leaf, 390 Light / 320 Light 200% | [Light](before/workout-390-light.png) · [200%](before/workout-320-light-200.png) | [Light](after/workout-390-light.png) · [412 dark](after/workout-412-dark.png) · [320-200%](after/workout-320-light-200.png) |
| Look & Home leaf, 390 dark | [before](before/look-home-390-dark.png) | [after](after/look-home-390-dark.png) |
| Data & backup leaf, 390 Light / 1440 Light | [390](before/data-390-light.png) · [1440](before/data-1440-light.png) | [390](after/data-390-light.png) · [390 dark](after/data-390-dark.png) · [1440](after/data-1440-light.png) |
| Equipment digest, 390 dark | [before](before/equipment-390-dark.png) | [after](after/equipment-390-light.png) · [dark](after/equipment-390-dark.png) |
| Reminders, 390 dark | [before](before/reminders-390-dark.png) | [after](after/reminders-390-dark.png) |
| About, 390 Light | [before](before/about-390-light.png) | [after](after/about-390-light.png) |

## What changed visually

- **Landing:** editorial `Settings` title under a named Back control, one
  full-width local search, six quiet task-category rows with live summaries,
  and one accent-tinted `Your data` summary panel using the existing backup
  truth (`Manage data` opens the existing Data & backup leaf). The old profile
  card and five legacy groups are gone.
- **Categories:** six short pages over the existing 13 leaves and Profile; the
  Athlete category owns the single profile entry. Category titles/intro and
  rows fit 320/390/412, 200% text and desktop; long labels collapse Back to a
  chevron visually while preserving the accessible name.
- **Profile panel:** aligned 680 px column, consistent 16 px gutter and shared
  Settings components, including readable date/name/numeric fields and the
  existing identity/body/goals controls.
- **Leaves:** shared Studio polish only — quieter sentence-case group labels,
  larger row labels, 13 px values/footnotes, stacked navigation summaries,
  16 px cards on `--surface-1`, tracked segmented controls, compact steppers,
  quiet 48 px inputs/time controls and 2 px focus rings. All owners, stored
  keys, validation and destructive/save/Undo behaviour are unchanged.
- **Search:** finds leaves and settings (`backup` → Data & backup; no false
  Equipment hit), keeps module-hidden items out, shows category paths
  (`Personalisation · Look & Home`), and restores query, result focus and
  scroll on Back.

## Inspected modes and checks

Every image in this gallery was rendered from the real app; representative
frames were inspected directly (landing/search/categories/leaves/profile,
desktop and 200% reflow, Light and Studio dark). Automated evidence lives in:

- `tests/settings_categories.test.js` — six-category mapping, routes,
  destination parents, module-aware leaf/setting search.
- `scripts/settings-nav-browser-check.mjs` — landing categories, category
  Back/focus restoration, leaf search result Back, module-off search/category
  omission, units, presets, equipment, data, Health Connect and 320/412/200%
  reflow.
- `scripts/settings-components-browser-check.mjs` — component probe, every
  category/leaf/Profile at 320/390 default and 200% text, focus rings, contrast
  and no clipped text.
- `scripts/settings-navigation-browser-check.mjs`,
  `scripts/settings-contextual-browser-check.mjs`,
  `scripts/settings-interaction-browser-check.mjs`,
  `scripts/settings-scroll-browser-check.mjs` — real navigation/Back, focus,
  scroll, contextual return and modal behaviour.
- `scripts/v3-settings-capture.mjs` — deterministic before/after captures.
- `scripts/contrast-audit.mjs` (all five themes), `theme-visibility`,
  `core-ergonomics`, `touch-target`, the full browser preflight and exact-head
  CI.
