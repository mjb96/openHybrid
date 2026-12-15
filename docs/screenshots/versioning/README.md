# Installed version display — screenshots

Generated from the real app bundle with deterministic fictional data only by
[`scripts/versioning-capture.mjs`](../../../scripts/versioning-capture.mjs). No
real athlete data, accounts or network services are involved. All captures were
inspected after rendering.

## Reproduce

```sh
node scripts/versioning-capture.mjs
```

## Captures

| Surface / state | Capture |
| --- | --- |
| App & support — Studio dark, 390 | [app-support-390-dark.png](app-support-390-dark.png) |
| App & support — Light, 390 | [app-support-390-light.png](app-support-390-light.png) |
| App & support — Light, 320 / 200% text | [app-support-320-light-200.png](app-support-320-light-200.png) |
| About → Installed version — Studio dark, 390 | [about-installed-version-390-dark.png](about-installed-version-390-dark.png) |

The panel shows both running identifiers of the app actually installed on this
device: the bundled public semantic version (`openHybrid v0.9.0`, the initial
pre-1.0 baseline) and the content-derived internal build identifier generated
in `js/build-info.js` (`Internal build b<12 hex>`). It states that nothing
fetches a newer release automatically; the version is not a "latest available
release" banner. The About leaf repeats the installed version and internal
build rows. Light and Studio dark use the existing Studio semantic tokens and
reuse the existing `s-data-panel` surface without a new palette or literal
colour.
