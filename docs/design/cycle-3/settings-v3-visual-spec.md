# V3 Settings directory — visual and interaction specification

*Status: implementer specification for V3 Settings directory on `main` baseline
`3061273caf85c958b68430651c80bd0d4b5ab98a`. Presentation-only pass over the
existing registry, store, routes and leaf owners.*

This specification implements the approved [Settings architecture](settings-architecture.md)
direction for V3: a six-category Settings directory with one local search, one
profile entry and polished Studio surfaces. It does not add settings, stored
fields, pages, permissions or capabilities.

## Scope and non-goals

**In scope**

- Settings landing (root) re-composed as a six-category directory.
- Category pages reachable from the directory, each listing its existing leaves.
- One profile entry (Athlete → Profile) with the existing profile panel intact.
- One local Settings search over leaves and registered setting keys, with
  module-visible gating, exact row/leaf targets, query and focus restoration.
- A quiet data summary panel on the landing that links to the existing
  Data & backup leaf.
- Shared Studio visual polish for Settings and Profile surfaces: editorial
  root header, left-aligned category/leaf headers, refined rows, dividers,
  cards, controls, typography, spacing, focus and Light / Studio dark parity.
- Updated presentation labels and grouping inside existing leaves where no
  preference or owner moves (for example, the Timer alerts alert group label).

**Explicit non-goals / deferred decisions**

| Deferred item | Why it is separate | Current V3 behaviour |
| --- | --- | --- |
| V6 Profile parity and Goals migration | Requires canonical profile/goal ownership review and show/cancel/Undo rules across existing profile fields. | Goals, body metrics and training goal remain inside the Profile panel. The Athlete category has one Profile entry; no Goals page or new route. |
| Training → Running leaf | Requires moving `thresholdPaceSeconds` and related running options between leaves. | Threshold pace stays in Units & language with its existing `visibleWhen` Running gate. |
| Moving week start to Personalisation | Would change leaf ownership and existing anchors. | `weekStartDay` stays in Plan & schedule with its existing summary and deep-link alias. |
| Separate rest-alert leaf or moving reminders | Would split current preference owners across new pages. | Rest alert sound/volume stay on Timer alerts; reminders stay on Reminders under Notifications & integrations. |
| V5b Data centre | New measured storage/counts, transfer preview and recovery UX. | The landing shows only the existing manual-backup truth from `describeLastBackup`; the Data & backup leaf keeps all existing export/import/restore/reset actions. |
| V15a App updates | Build identity, worker lifecycle checks and restart safety are a separate engineering slice. | App & support → About keeps the current version, source and licence information. |
| V14 Offline/Help/Privacy and Android permission diagnostics | New screens/diagnostics require separate native and copy decisions. | No new leaves; existing module explanations and licence sheet remain. |
| New preferences (display density, date format, etc.) | Out of scope for a presentation-only PR; schema, store paths and registry defaults stay unchanged. | Existing preferences only. |
| Moving profile photo editing off the landing avatar | The landing profile card is retired; the capability must not be duplicated. | Profile photo remains editable from Profile → Profile photo (`pick-avatar`). |

## Information architecture

The approved six categories display in this order. Every existing
`SETTINGS_PAGES` leaf and Profile appears exactly once. Existing routes, page
IDs, destination IDs, anchors and stored keys do not change.

| Category (route) | Icon | Landing summary (live where available) | Leaves (existing route / page id) |
| --- | --- | --- | --- |
| **Athlete** (`#/settings/athlete`) | `user` | Name · training goal | **Profile** (`#/settings/profile`, special panel) — single profile entry |
| **Training** (`#/settings/training`) | `dumbbell` | Active equipment profile · Workout defaults | **Workout** (`#/settings/workout`, `training.workout`), **Timer alerts** (`#/settings/timer-alerts`, `training.timers`), **Plan & schedule** (`#/settings/plan-schedule`, `training.schedule`), **Equipment** (`#/settings/equipment`, `once.equipment`) |
| **Personalisation** (`#/settings/personalisation`) | `sparkle` | Theme · palette · weight/distance units | **Look & Home** (`#/settings/look-home`, `once.look`), **Units & language** (`#/settings/units`, `once.units`) |
| **Notifications & integrations** (`#/settings/notifications`) | `bell` | Modules on · Health Connect status | **Reminders** (`#/settings/reminders`, `training.reminders`), **Modules** (`#/settings/modules`, `once.modules`), **Integrations** (`#/settings/integrations`, `connections.integrations`), **Watches** (`#/settings/watches`, `connections.watches`), **AI Coach** (`#/settings/ai-coach`, `connections.coach`) |
| **Data & storage** (`#/settings/data-storage`) | `download` | Stays on this phone | **Data & backup** (`#/settings/data`, `data.backup`) |
| **App & support** (`#/settings/app-support`) | `book` | `openHybrid v<APP_VERSION>` | **About** (`#/settings/about`, `about`) |

New category routes are pure presentation routes (`settingsCategoryForRoute`);
`SETTINGS_PAGES` remains the 13-leaf registry list. The legacy `#profile`,
`#/profile`, `#settings` and existing leaf deep links keep resolving through
`js/settings/route.js`.

**Module gates.** A leaf whose destination is gated by a module is omitted
from its category and from search when that module is off. With Health off,
Integrations is absent from Notifications & integrations and from search; its
old deep link keeps the existing destination fallback (Settings root) and no
stored data is modified.

## Visual direction

Studio is the approved language: warm paper / charcoal, one teal action
accent, flat divider-separated lists, typography-led hierarchy and quiet
secondary actions. No gradients, decorative badges, nested cards, new palette
or new webfont.

| Surface | Decision |
| --- | --- |
| Root header | Named Back to the real origin, then a large left-aligned `Settings` title (2 rem / 780, −0.045em). No sticky bar chrome on the root; content scrolls below it. Header aligns to the 680 px reading column on desktop. |
| Profile/category/leaf header | The same centred column. Leaf and category pages use the existing sticky `.s-page__header` with the collapsing title contract (1.5 rem / 800 → 1 rem scrolled) and a 48 px named Back target. On desktop the header is capped to the content column so Back sits beside the reading column, not at the screen edge. |
| Landing search | One full-width, 48 px high quiet field directly under the title, with a leading search icon and visible focus ring. Placeholder: `Search settings`. Query text is preserved when returning from a result. |
| Category directory | One grouped card of six 64 px minimum rows with 36 px quiet icon tiles, label + live summary (stacked under the label at every width), chevron. No profile card or 13-leaf wall on the landing. |
| Data summary | One quiet accent-tinted panel below the directory: small label `On this installation`, heading `Your data`, the existing manual-backup detail from `describeLastBackup`, and one quiet `Manage data` button to Data & backup. Never claims a backup exists when none was recorded. |
| Category page | Same `.s-page` chrome; short one-line intro; one plain card of leaf rows (or the single profile entry on Athlete) with live summaries. No controls, new settings or duplicate leaf shortcuts. |
| Profile entry | One card-shaped row on the Athlete category: 48 px avatar (photo or initials; no camera emoji overlay), name, goal · experience, existing backup/privacy status line and chevron. The whole row is the one `open-settings-profile` control. Avatar/photo editing stays on Profile → Profile photo. |
| Leaf pages | Existing groups, rows and control builders unchanged in ownership. Refined shared CSS: quieter group labels, 14 px row labels, 13 px values/footnotes, 13 px page intros, flat surface-1 cards with divider rules, tracked segmented controls, compact stepper groups, consistent 48 px inputs, 64 px minimum rows and 2 px `--focus-ring` focus. |
| Profile panel | Same header and 680 px column; the existing profile settings groups and athlete profile content gain the same 16 px inline gutter and typography as Settings leaves. No profile feature is removed. |
| Controls | Preserve shared contracts: `.s-switch` 48 px hit area around a 42×24 track; segmented options 44 px and one line at default text; stepper buttons 48 px with 64 px value; inputs/time 48 px; back 48 px; buttons/actions 44 px; focus ring 2 px solid `--focus-ring`. |
| Colour | Semantic tokens only (`css/tokens.css` / `css/settings.css`). Light paper + white surfaces; Studio dark charcoal + lifted green-grey. Alternate dark palettes (Slate, Forest, Ember) follow the same tokens. Status text uses `--warning-text` / `--danger-text` at full opacity; only unavailable controls dim. |
| Motion | Existing short colour/background transitions only. No new motion; `prefers-reduced-motion` and existing collapse transition are preserved. |

## Complete state matrix

Captures are generated from the deterministic synthetic athlete with the real
app bundle by `scripts/v3-settings-capture.mjs`. Baseline renders are in
[`docs/screenshots/v3-settings/before/`](../../screenshots/v3-settings/before/);
delivered renders are in
[`docs/screenshots/v3-settings/after/`](../../screenshots/v3-settings/after/).

### Settings landing

| State | Required presentation | Acceptance / evidence |
| --- | --- | --- |
| Default, 390 Light and Studio dark | Back → large `Settings` title → search → six category rows → Your data panel. No profile card, no old Training/Set once groups. | `landing-390-{light,dark}.png`; category labels and live summaries visible; no horizontal overflow. |
| 412 Light, 320 Light and 320/390 at 200% | Labels, summaries and data panel wrap without clipping or hidden chevrons; search and rows remain reachable; title wraps/shrinks per existing contract. | `landing-412-light`, `landing-320-light`, `landing-390-light-200`, `landing-320-dark-200`; components browser check inspects clipped text, back/title overlap and document overflow. |
| Desktop 1440 Light and dark | Reading column centred at 680 px; header title/back, search, directory and data panel share its edges; no stretched rows. | `landing-1440-{light,dark}.png`; Settings component check. |
| Active search with results | Query stays in the field; result card with leaf and/or setting rows; row summary shows category path (e.g. `Training · Workout`); thematic search (`theme`) returns the exact Theme row. | `search-backup-390-light`, `search-rest-390-dark`, `search-theme-1440-dark`; `settings-nav-browser-check` asserts `thm` fuzzy match, result click, anchored page and Back restoring query + exact result focus. |
| No results | Quiet inline status `No settings match that search.` inside the card column; no dead rows. | `search-empty-390-light`; status role/assertion in `settings-nav-browser-check`. |
| Module disabled | Health off removes Integrations from Notifications & integrations and from search; Running off removes Threshold pace from search (existing leaf row visibility unchanged). | New unit search tests + browser module-off assertion. |
| No backup / recent backup / stale backup | Data panel uses the existing `describeLastBackup` wording: never says a copy exists without an export; stale copy stays honest. | Unit test + visual state check; `Manage data` opens Data & backup leaf. |
| Keyboard/focus | Tab reaches search, six category rows, Manage data; 2 px focus ring; Enter opens category; Back returns focus to the exact category row and prior scroll. | `settings-components-browser-check` focus contract plus new category/Back assertion in `settings-nav-browser-check`. |

### Category pages

| Category | States | Presentation / owner notes |
| --- | --- | --- |
| Athlete | Populated profile; long name; photo set or initials; backup status browser vs Android folder. | One profile entry. Opens Profile panel; `Name`, `fitnessGoal`, `fitnessLevel`, body metrics owners unchanged. |
| Training | Default; module off irrelevant; Active gym long name; 320/200%. | Four leaf rows with live summaries; opens existing leaf routes. Equipment contextual origin still returns to the exact Plans/workout trigger. |
| Personalisation | Light/dark/system; alternate palette; imperial units. | Two leaf rows; summaries reflect stored theme, palette and units; no store rewrite. |
| Notifications & integrations | Health on/off; Health Connect connected/off; not-set-up AI Coach; 320/200% wrapping of long category title. | Category title wraps in header; Integrations omitted when Health off; Reminders/Modules/Watches/AI Coach remain. |
| Data & storage | No backup; recent backup; browser vs Android auto-backup status. | One leaf row to Data & backup; no duplicate action on the category page. |
| App & support | Default; long version if present; 320/200%. | One leaf row to About; version summary from `APP_VERSION`. |
| Deep link / cold Back | Direct `#/settings/<category>` open, refresh, Escape. | Back reaches Settings root; no history outside document; category page has 48 px Back. |

### Leaves (presentation changes only)

For every leaf below, visual changes are shared chrome/typography/spacing/control
polish. Controls, validation, stored keys and side-effect owners remain as
specified in the registry.

| Leaf | Canonical preference owner / keys | Old-link alias | Commit / Cancel / Undo |
| --- | --- | --- | --- |
| Workout (`training.workout`) | `previousValuesScope`, `progressionIncrement`, `showPlateHints`, `autoWarmupRamp`, `restTimerEnabled`, `keepAwake`, `livePR`, `restOverrides`, `exercisePrefs`; active gym `activeEquipmentProfileId` | `#/settings/workout`, `rest-timer` anchor | Immediate save with `settingsStore` / existing setters; Reset page confirms then offers Undo. |
| Timer alerts (`training.timers`) | `restAlertSound`, `restAlertVolume`, `restPeriods`; render-side background alert permission status | `#/settings/timer-alerts` | Immediate/commit on change; rest presets update tiers; Reset page confirms + Undo. |
| Plan & schedule (`training.schedule`) | `autoAdvanceWeek`, `weekStartDay`, `weeklyFrequency`, `sessionMinutes`, `musclePriorities` | `#/settings/plan-schedule` | Immediate/change commit; Reset page confirms + Undo. Week start remains here (deferred move). |
| Reminders (`training.reminders`) | `notificationsEnabled`, `reminderTime`, `notifWeeklySummary`, `notifStreak`, `streakAlertTime`, `notifMissedWorkout`, `notifFastingStage`; permission row when not granted | `#/settings/reminders` | Immediate commit; times save on change; permission Allow asks native/browser; disabled reasons inline. |
| Units & language (`once.units`) | `weightUnit`, `distanceUnit`, `measurementUnit`, `thresholdPaceSeconds` | `#/settings/units` | Display-only unit conversions, no stored rewrite; invalid pace toast refuses and leaves canonical seconds; Running off hides threshold row. |
| Equipment (`once.equipment`) | `equipmentProfiles`, `activeEquipmentProfileId`, `equipment`, `bandWeights`, plate setup, dumbbells, machine stacks | `#/settings/equipment` | Existing explicit saves/renames/add/delete; no rewrite of logged sets. |
| Look & Home (`once.look`) | `theme`, `palette`, `reducedMotion`, `textSize`, `haptics`, `ui`; layout sheet links | `#/settings/look-home` | Immediate commit; text size scales root; Reset page confirms + Undo; home/progress layout opens existing sheet. |
| Modules (`once.modules`) | `hybridTraining`, `modules.*`, `fastingDefault` | `#/settings/modules` | Immediate commit with existing module visibility; Reset page confirms + Undo. |
| Watches (`connections.watches`) | File import owner (`import-fit-files`); read on device | `#/settings/watches` | Opens existing FIT picker; no pairing/Bluetooth claim. |
| Integrations (`connections.integrations`) | `healthConnect.*` | `#/settings/integrations` | Connect/sync through existing native bridge; toggles disabled with reason until connected; hidden from category/search when Health module off. |
| AI Coach (`connections.coach`) | Informational only; no provider or key | `#/settings/ai-coach` | None; explains local training-context export. |
| Data & backup (`data.backup`) | Export/import/restore/reset actions and metadata; no new storage model | `#/settings/data` | Export creates JSON/CSV; import preview/sheet; reset typed confirm; restore previous copy; browser omits Android-only folder action. |
| About (`about`) | `APP_VERSION`, source link, licences sheet, local-only note | `#/settings/about` | Source opens external GitHub; Licences opens offline sheet with managed modal and focus return. |

### States checked on affected leaves

- **Empty/unavailable:** module-off integration; Running-off threshold; no rest
  overrides; no equipment machine stacks; no reminders permission; no backup.
- **0/1/many:** no custom exercise preferences; one gym profile vs multiple;
  many weight entries; one hardware watch import vs none.
- **Long values:** long profile name, custom equipment/profile names, long
  step-goal formatted numbers, long unit/date labels; wrap, never clip.
- **Error/warning:** notification permission needed/blocked, rest background
  alerts blocked, invalid threshold pace, invalid step goal (reverts to saved),
  persistence failure keeps existing app-wide failure feedback; no new storage
  semantics are invented by V3.
- **Focus/keyboard:** every row is a button or labelled control; 2 px
  `--focus-ring`; search focus preserved across live re-render; leaf Back
  restores category scroll + exact leaf row focus; category Back restores
  landing scroll + exact category row focus; profile Back returns to Athlete
  category; Escape/Android Back pop one level; closing the overlay restores the
  originating screen, scroll and trigger focus.
- **Save/cancel/Undo:** unchanged from owning leaves; page reset confirmation
  and Undo; invalid input never overwrites stored state; Back/cancel never
  mutates.

## Responsive and theme matrix

| Matrix cell | Requirement |
| --- | --- |
| 320, 390, 412 mobile | No horizontal overflow; 64 px rows; controls stack below labels at ≤480 px as today; category/profile/data text wraps. |
| 320 and 390 at 200% root text | No clipped label/value/title; Back and controls reachable; header wraps without overlap; segmented options may wrap only as fallback. |
| 1440 desktop Light and Studio dark | 680 px reading column centered; root/leaf header aligns; cards and rows do not stretch; direct scannability. |
| Light and Studio dark | Equal hierarchy, AA contrast for all text (13 px values/footnotes), surface/divider distinction without borders on every element. |
| Slate, Forest, Ember | Shared Settings primitives resolve palette action/focus/status tokens; existing `settings-components-browser-check` palette probe stays green. |
| Reduced motion | Existing collapse/transition behaviour respects prefers-reduced-motion; no new animation. |

## Baseline evidence (before implementation)

Baseline renders (28) were captured from `main` at `3061273c` before any
production edit:

- Landing/search: `landing-390-light`, `landing-390-dark`, `landing-412-light`,
  `landing-1440-light`, `landing-1440-dark`, `landing-320-light`,
  `landing-390-light-200`, `landing-320-dark-200`, `search-backup-390-light`,
  `search-rest-390-dark`, `search-theme-1440-dark`, `search-empty-390-light`.
- Leaf/Profile: `profile-390-{light,dark}`, `profile-1440-light`,
  `workout-390-{light,dark}`, `workout-320-light-200`,
  `look-home-390-{light,dark}`, `data-390-{light,dark}`, `data-1440-light`,
  `equipment-390-{light,dark}`, `reminders-390-{light,dark}`,
  `about-390-light`.

Observed baseline issues driving the pass:

1. The landing is a profile card + search + five old groups (`Training`,
   `Set once`, `Connections`, `Data`, `About`) with 13 undifferentiated page
   rows; the approved six-category directory is absent.
2. Search only matches registry keys; "backup" spuriously matches
   `Equipment` through cross-word subsequence matching, and there is no
   leaf-level result. Profile setting results cannot open Profile.
3. Leaf pages on desktop centre the title while the Back control sits at the
   far screen edge; the Profile settings groups are flush against the panel
   edge with no gutter.
4. Controls visually compete: bordered segment chips, large centred text
   inputs, flush left-aligned labels; group labels read louder than content;
   the landing profile avatar displays a camera emoji overlay.
5. Data/about/secondary pages are visually identical walls of cards with no
   category context or landing data truth.

## Delivered acceptance mapping

| Requirement | Evidence to attach after implementation |
| --- | --- |
| Six categories, single search, single profile entry | `settings-nav-browser-check`, `settings-components-browser-check`, new unit tests in `tests/settings_categories.test.js`, captures above. |
| Preserve routes/aliases/module gates/search focus/scroll | `settings-navigation-browser-check`, `settings-contextual-browser-check`, `settings-interaction-browser-check`, `settings-scroll-browser-check`, `v2-shell-browser-check`, route/registry tests. |
| No store/schema change | `tests/settings_registry.test.js`, `tests/settings_store.test.js`, `settings/registry.js` untouched keys/defaults. |
| Visual quality Light/Studio dark, mobile/desktop/200% | After captures in `docs/screenshots/v3-settings/after/`, inspected images recorded in the delivery gallery and PR. |
| Accessibility and controls | `settings-components-browser-check` geometry/contrast/focus; `contrast-audit`, `theme-visibility-browser-check`, `core-ergonomics-check`, `touch-target-browser-check`. |
| Navigation map honesty | `destination_registry.test.js` + `tap-map-browser-check` with category destinations and unique controls. |
| Offline/static root | `npm run precache:gen` changes `sw.js` cache hash; `npm run verify`; full `npm run preflight`. |
