# V7 Home and Train — production implementation renders

These Chromium captures use the production web bundle from the V7 review branch
and a deterministic fictional Base Strength athlete. The capture script stages
the same allowlisted files that ship to web and Android.
`node scripts/v7-home-train-capture.mjs` regenerates the gallery. See the
[approved design gallery](../README.md) for comparison.
Mobile captures use 390 × 844 CSS px and desktop captures use 1440 × 980 CSS px
unless the link gives another size.

| State | Production mobile | Production desktop | Approved mockup |
| --- | --- | --- | --- |
| **Home · Standard** | [Light · 3 exercises, 390](home-standard-390-light.png) · [Dark · 390](home-standard-390-dark.png) | [Light · 1440](home-standard-1440-light.png) · [Studio Dark · 1440](home-standard-1440-dark.png) | [Light 390, Dark 1440](../home-standard-390-light.png) |
| **Home · Compact** | [Light · 2 exercises, 390](home-compact-390-light.png) | [Studio Dark · 1440](home-compact-1440-dark.png) | [Light 390, Dark 1440](../home-compact-390-light.png) |
| **Home · Compact, expanded** | [Light · complete 5-exercise list, 390](home-compact-expanded-390-light.png) | — | [Light 390](../home-compact-expanded-390-light.png) |
| **Home · Active workout** | [Studio Dark · Resume workout, 390](home-active-390-dark.png) | [Light · 1440](home-active-1440-light.png) | [Dark 390, Light 1440](../home-active-390-dark.png) |
| **Home · Rest day** | [Light · check-in and next session, 390](home-rest-390-light.png) | [Studio Dark · 1440](home-rest-1440-dark.png) | [Light 390, Dark 1440](../home-rest-390-light.png) |
| **Train · Ready entry** | [Studio Dark · 390](train-390-dark.png) · [Light · 390](train-390-light.png) | [Light · Start workout · 1440](train-1440-light.png) | [Dark 390, Light 1440](../train-390-dark.png) |
| **Accessibility reflow** | [Home · 320 at 200%](home-320-200-dark.png) · [Home · 390 at 200%](home-390-200-light.png) · [Train · 320 at 200%](train-320-200-light.png) | The browser check measures desktop reflow at 200% | — |
| **Home · Dated recap** | — | [Completed strength, a run and a walk on Today](home-today-recap-1440-light.png) | — |

## What to compare

- **Session sheet**: one toned `--surface-1` grouping with a 14px radius and 1px
  divider, a 40px/52px/56px session title, a single contextual filled action
  (51px, capped at 276px in the desktop split), the ordered prescription with a
  22–28px ordinal column, tabular targets that stack left at enlarged text, and the single
  `Show all N exercises` / `Show fewer exercises` disclosure.
- **Plan load / Last logged**: authored starting loads render as `Plan load
  60 kg` (or converted `lb`); dated prior evidence renders as `Last logged 52.5
  kg × 8 · 27 July` only in the expanded Home list or on Train, never as
  today's target.
- **Week panel**: the seven-day calendar with the athlete's week start, accent
  today disc and `aria-current="date"`, independent selection on `--surface-2`,
  semantic finished/logged/planned/missed/rest marks, finished-first counts,
  and the inline dated detail. Selecting Today can reveal its complete recap. A
  mixed date opens the date-filtered History list, where each row retains its
  saved identity. The date rail marks off-schedule activity separately from
  planned-session credit. Past-day details stay observational.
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
