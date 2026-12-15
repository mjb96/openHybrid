# V8 Active workout cockpit — screenshots

Generated from the real app bundle with the deterministic fictional synthetic
athlete only by
[`scripts/v8-cockpit-capture.mjs`](../../../scripts/v8-cockpit-capture.mjs).
No real athlete data, accounts or network services are involved. All captures
were inspected after rendering; assertions live in the required browser checks
(`ux-active-workout`, `finish-review`, `set-row`, `lg2-keyboard` and
`rest-timer`).

## Reproduce

```sh
node scripts/v8-cockpit-capture.mjs
```

## Captures

| Surface / state | Capture |
| --- | --- |
| Active cockpit — Light, 390 | [active-light-390.png](active-light-390.png) |
| Active cockpit — Studio dark, 390 | [active-dark-390.png](active-dark-390.png) |
| Active cockpit — Light, 412 | [active-light-412.png](active-light-412.png) |
| Active cockpit — Studio dark, 390 / 200% text | [active-dark-390-200.png](active-dark-390-200.png) |
| Active cockpit — Studio dark, 320 / 200% text | [active-dark-320-200.png](active-dark-320-200.png) |
| Finish review — Studio dark, 390 | [finish-review-dark-390.png](finish-review-dark-390.png) |
| Finish storage failure recovery — Light, 390 | [finish-storage-failure-light-390.png](finish-storage-failure-light-390.png) |

## What the captures show

- The open exercise leads with a quiet **Exercise N of M** position line above
  the exercise name and target, so the current lift is clear after switching
  from the rail or starting from Home/Train.
- The next incomplete set keeps the single accent rail and now carries
  `aria-current="true"`; the rest dock remains reserved above the nav with the
  next-set context line.
- At 320px/200% the active header's volume/sets/time grid wraps by text width
  instead of overlapping, keeping the same labels and values without hiding
  data; the Finish action remains reachable.
- A Finish save failure keeps the review dialog open with an inline recovery
  message, **Export backup**, and re-enabled **Finish Workout** / **Keep
  Training** actions. No receipt opens and no draft is thrown away; retrying
  after storage recovers saves the same session.
- Studio Light/dark use only the shared semantic tokens; no new palette,
  framework or literal colour was introduced.
