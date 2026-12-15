# Mandatory Sex selection — screenshots

Generated from the real app bundle with deterministic fictional data only by
[`scripts/mandatory-sex-capture.mjs`](../../../scripts/mandatory-sex-capture.mjs).
No real athlete data, accounts or network services are involved. The existing
profile prompt uses a fictional athlete with legacy `other`; the Profile
capture uses a canonical `female` profile. All captures were inspected after
rendering (Light and Studio dark, 320/390/412, 200% text).

## Reproduce

```sh
node scripts/mandatory-sex-capture.mjs
```

## Captures

| Surface / state | Capture |
| --- | --- |
| Existing unresolved profile prompt — Studio dark, 390 | [gate-390-dark.png](gate-390-dark.png) |
| Existing unresolved profile prompt — Light, 390 | [gate-390-light.png](gate-390-light.png) |
| Existing unresolved profile prompt — Light, 320 / 200% text | [gate-320-light-200.png](gate-320-light-200.png) |
| Prompt with explicit Female selected and Continue enabled — Studio dark, 412 | [gate-selected-412-dark.png](gate-selected-412-dark.png) |
| New-profile onboarding Sex step — Studio dark, 390 | [onboarding-sex-390-dark.png](onboarding-sex-390-dark.png) |
| New-profile onboarding Sex step — Light, 390 | [onboarding-sex-390-light.png](onboarding-sex-390-light.png) |
| Onboarding validation error and reflow — Studio dark, 320 / 200% text | [onboarding-sex-error-320-dark-200.png](onboarding-sex-error-320-dark-200.png) |
| Profile Sex row — Studio dark, 390 | [profile-sex-390-dark.png](profile-sex-390-dark.png) |
| Profile Sex row — Light, 390 | [profile-sex-390-light.png](profile-sex-390-light.png) |
| Android WebView prompt — API 36 ARM64 emulator, Pixel 6 profile | [android-emulator-gate.png](android-emulator-gate.png) |

## What the captures show

- The existing-profile prompt is a single Studio surface with the required
  explanatory copy, a **Sex** field with exactly **Male** and **Female**, no
  legacy option, no Skip/Dismiss/close control, neither option preselected,
  and a disabled **Continue** until an explicit choice. The selected state uses
  the shared focus/accent tokens.
- Onboarding step 1 adds the required Sex field beneath the name field; the
  validation error is visible and the tall step scrolls at 320 px / 200% text
  without horizontal overflow.
- Profile shows only Male/Female for Sex with the required footnote; selecting
  one cannot clear it.
- Both Light and Studio dark follow the shared semantic tokens; no new palette
  or literal colours were added.
- The Android capture is from the debug WebView running the current bundled
  assets on an API 36 ARM64 emulator; the screenshot was captured through the
  WebView DevTools endpoint after seeding a fictional legacy `other` profile.
