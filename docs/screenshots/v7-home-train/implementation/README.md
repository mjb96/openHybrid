# V7 Home and Train — production implementation renders

These are actual Chromium captures of the **shipped production implementation**
(`scripts/v7-home-train-capture.mjs`), using the deterministic fictional Base
Strength athlete fixture (no real data). They sit alongside the approved
[V7 design gallery](../README.md) and [interactive mockup](../../../mockups/cycle-3/v7-home-train.html).
Mobile captures are 390 × 844 CSS px and desktop captures are 1440 × 980 CSS px;
all are captured in the real app, not the design prototype. Review/celebration
overlays are not shown.

| State | Production mobile | Production desktop | Approved mockup |
| --- | --- | --- | --- |
| **Home · Standard** | [Light · 3 exercises, 390](home-standard-390-light.png) · [Dark · 390](home-standard-390-dark.png) | [Light · 1440](home-standard-1440-light.png) · [Studio Dark · 1440](home-standard-1440-dark.png) | [Light 390, Dark 1440](../home-standard-390-light.png) |
| **Home · Compact** | [Light · 2 exercises, 390](home-compact-390-light.png) | [Studio Dark · 1440](home-compact-1440-dark.png) | [Light 390, Dark 1440](../home-compact-390-light.png) |
| **Home · Compact, expanded** | [Light · complete 5-exercise list, 390](home-compact-expanded-390-light.png) | — | [Light 390](../home-compact-expanded-390-light.png) |
| **Home · Active workout** | [Studio Dark · Resume workout, 390](home-active-390-dark.png) | [Light · 1440](home-active-1440-light.png) | [Dark 390, Light 1440](../home-active-390-dark.png) |
| **Home · Rest day** | [Light · check-in and next session, 390](home-rest-390-light.png) | [Studio Dark · 1440](home-rest-1440-dark.png) | [Light 390, Dark 1440](../home-rest-390-light.png) |
| **Train · Ready entry** | [Studio Dark · Start workout, 390](train-390-dark.png) | [Light · Start workout · 1440](train-1440-light.png) | [Dark 390, Light 1440](../train-390-dark.png) |
| **Accessibility reflow** | [320 × 1100 · 200% Studio Dark](home-320-200-dark.png) · [390 × 1100 · 200% Light](home-390-200-light.png) | 200% desktop is measured by `v7-home-train-browser-check` | — |

## What to compare

- **Session sheet**: one toned `--surface-1` grouping with a 14px radius and 1px
  divider, a 40px/52px/56px session title, a single contextual filled action
  (51px, capped at 276px in the desktop split), the ordered prescription with a
  22–28px ordinal column and right-aligned tabular targets, and the single
  `Show all N exercises` / `Show fewer exercises` disclosure.
- **Plan load / Last logged**: authored starting loads render as `Plan load
  60 kg` (or converted `lb`); dated prior evidence renders as `Last logged 52.5
  kg × 8 · 27 July` only in the expanded Home list or on Train, never as
  today's target.
- **Week panel**: the seven-day calendar with the athlete's week start, accent
  today disc and `aria-current="date"`, independent selection on `--surface-2`,
  semantic finished/logged/planned/missed/rest marks, finished-first counts,
  and the inline dated detail with Open full activity / Move to… / Undo move.
  Today's session remains stable while another date is inspected.
- **Support groups**: Recovery & wellness places confidence first above the
  score and isolated check-in; Coaching carries one evidence-backed item and the
  existing non-blocking ask-the-coach chips. On a rest day where Check-in is the
  primary action the duplicate group entry is hidden.
- **Train**: title and local date, shared session sheet with equipment context,
  `Choose another workout` directly below, the same week panel with an explicit
  `Open scheduled session`, quiet Run/Walk/Fast quick starts, Exercise library
  and recent activities/History. At wide widths the week and quick starts sit
  in the right column and the session spans roughly 600px with a 384px support
  column; below 992px and at 200% text it is one content lane.
- **Feedback differences**: production shows the existing Settings-derived
  phase label (e.g. `Build`) and the athlete's real equipment profile name;
  the mockup's fictional "Sam"/"Main gym" strings are placeholders for the same
  owners.

## Evidence limits

These screenshots are Chromium visual evidence only. Physical Android device
checks (gesture/three-button Back, IME, sensors, install) and owner-installed
PWA acceptance remain separate human gates and are **NOT RUN** here. Exact-head
CI browser checks and measurements are recorded in the implementation PR.
