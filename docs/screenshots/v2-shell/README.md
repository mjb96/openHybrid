# V2 shell and exact return

The accepted baseline is `8514f657d20ecee333efd3d41449c917a6b5a85a`. Both
columns are real Chromium viewport captures of the app using the same
[fictional athlete](../../../scripts/lib/synthetic-athlete.mjs), local assets,
and clock. The capture uses reduced motion and dismisses the fixture's startup
milestone before recording the shell.

| Surface | Baseline | V2 candidate |
| --- | --- | --- |
| Home on desktop, Light, 1440 px | [Before](before/home-light-1440.png) | [After](after/home-light-1440.png) |
| Home on desktop, Studio Dark, 1440 px | [Before](before/home-dark-1440.png) | [After](after/home-dark-1440.png) |
| Home dock, Light, 390 px | [Before](before/home-light-390.png) | [After](after/home-light-390.png) |
| Home dock, Studio Dark, 390 px at 200% text and a 24 px system inset | [Before](before/home-dark-390-200.png) | [After](after/home-dark-390-200.png) |
| Home dock, Light, 320 px at 200% text | [Before](before/home-light-320-200.png) | [After](after/home-light-320-200.png) |
| Exact History record from the Progress review, Studio Dark, 390 px | [Before](before/exact-history-dark-390.png) | [After](after/exact-history-dark-390.png) |

At desktop width the four destination controls move into a 144 px Studio rail
beside the bounded reading column. The dock uses opaque canvas, line icons and
a teal indicator. The [Progress Resume strip](after/resume-light-390.png)
opens the workout already in progress. Contextual Settings and History use their full-screen
surfaces. The exact History record stays the same. The regression checks
cover the browser and Android-bridge Back transitions that a receipt
screenshot cannot show.

Run `node scripts/v2-shell-browser-check.mjs --out=/tmp/v2-after` to measure
the candidate and reproduce the images. For a baseline capture, add
`--capture-only --root=<extracted-baseline>` and use a different output folder.
The script also measures all four destinations in both themes at 320, 390 and
412 px, 320 and 390 px at 200%, short landscape, and desktop at default and
200% text. Its keyboard, native-bridge and installed-worker simulations run in
Chromium. Physical Android evidence remains outstanding.
