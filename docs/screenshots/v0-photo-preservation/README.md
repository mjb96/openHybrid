# V0 — JSON Replace photo preservation evidence

8 December 2026. Actual Chromium renders from the design prototype's production-like app shell, using isolated synthetic state, real canvas-generated JPEGs and fictional GPS routes. No real training, health or photo data was used.

## Before the correction (baseline `630e48c`)

| Capture | Observation |
| --- | --- |
| [before-result-light-390.png](before-result-light-390.png) | Baseline Replace result reports training and routes only. There is no photo outcome. |
| [before-photos-after-reload-light-390.png](before-photos-after-reload-light-390.png) | The local photo tiles still carry their dates and notes, but the JPEG bytes are gone because Replace deleted the shared IndexedDB database. The baseline probe also found the imported JSON's foreign photo metadata in state, while both local photo blobs were missing. |

Baseline probe result: `localPhoto10: missing`, `localPhoto17: missing`, `foreignPhoto03: missing`, and stored `progressPhotos` were the foreign records. Routes were restored after the database was recreated.

## After the correction

| Capture | Observation |
| --- | --- |
| [replace-light-390.png](replace-light-390.png) | Replace confirmation states that local photos stay and that the file's two verified GPS routes replace the device routes. |
| [replace-dark-390.png](replace-dark-390.png) | The same confirmation in Studio dark. |
| [replace-light-320-200.png](replace-light-320-200.png) | 320 px at 200% text. The photo and GPS consequences remain visible; the sheet and controls stay inside the viewport. |
| [result-light-390.png](result-light-390.png) | Result reports the two restored routes and states that progress photos on the device were kept. |
| [result-dark-390.png](result-dark-390.png) | The same result in Studio dark. |
| [photos-after-reload-light-390.png](photos-after-reload-light-390.png) | Both local photos render from IndexedDB after reload. Their metadata, IDs and exact JPEG bytes match the pre-Replace values. |
| [previous-copy-light-390.png](previous-copy-light-390.png) | The previous-copy confirmation states that GPS routes and progress photos already on the device are kept; the copy is training state only. |

The focused `scripts/backup-import-browser-check.mjs --required` run also covers verified-empty GPS, repaired GPS, a failed route transaction, a blocked active GPS recording, missing-photo metadata and pre-existing orphan bytes.

No horizontal document overflow was measured at 320 or 390 px with 200% text. All controls remained at least 44 px.
