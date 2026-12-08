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
| [replace-unverified-light-390.png](replace-unverified-light-390.png) | A historical empty v4 envelope without the coverage marker is not treated as a verified zero; the sheet says existing GPS routes will be kept and points to Merge. |
| [result-light-390.png](result-light-390.png) | Result reports the two restored routes and states that progress photos on the device were kept. |
| [result-dark-390.png](result-dark-390.png) | The same result in Studio dark. |
| [photos-after-reload-light-390.png](photos-after-reload-light-390.png) | Both local photos render from IndexedDB after reload. Their metadata, IDs and exact JPEG bytes match the pre-Replace values. |
| [previous-copy-light-390.png](previous-copy-light-390.png) | The previous-copy confirmation states that GPS routes and progress photos already on the device are kept; the copy is training state only. |

## Review corrections

- A destructive GPS scope now requires a supported envelope version, the fields that version requires, exactly one non-empty payload, a complete `routeCoverage` marker whose count matches, and zero repaired/reserved records. Historical empty v4 snapshots without the marker preserve routes.
- Completeness is affirmative evidence from a successful, complete route-store read. `wrapExport` records `complete: false` when the read result is missing/failed, when sanitization dropped or repaired records, or when the read count does not match. `buildCompleteBackup` refuses to write such a file. An incomplete exported envelope is therefore unverified and cannot authorise destructive route replacement.
- The actual IndexedDB reader treats unavailable storage as a failed read, passes malformed rows through to validation, synthesizes unrepresented raw legacy fallback rows instead of omitting them, and resolves only after the read transaction completes.
- Preserved routes are checked against every imported run that could use activation or legacy week/day fallback. A legacy/weak run with a matching preserved route blocks the Replace before mutation with actionable guidance. Exact session-linked runs never use the fallback.
- The pre-commit fence compares a state revision captured before confirmation and again after the asynchronous snapshot/route read. A concurrent photo/state change, an active GPS recording that starts during preparation, or an unreadable route store stops the Replace untouched.
- The actual Android mirror result is inspected. Browser unavailability is silent; an applicable mirror error or an unconfirmed queued write is reported as a partial outcome rather than a complete restore.
- Reserved migration ids are dropped by the route sanitizer and cannot establish destructive coverage. Verified route counts are compared with the committed route record count.

The focused `scripts/backup-import-browser-check.mjs --required` run covers all of the above plus verified-empty GPS, repaired GPS, a failed route transaction, missing-photo metadata, pre-existing orphan bytes, stale confirmation, weak attribution, exact-session attribution and Android mirror failure.

No horizontal document overflow was measured at 320 or 390 px with 200% text. All controls remained at least 44 px.
