# V4a — Backup truth evidence

8 December 2026. Actual Chromium renders of Settings → Data & backup using isolated synthetic state. No real training, health or photo data was used.

| Capture | Observation |
| --- | --- |
| [data-light-390.png](data-light-390.png) | Create backup leads the page. The JSON scope is named as training, settings and GPS routes; the footnote says photo images are not included and names the separate photo ZIP. Last export activity is distinct from automatic backup. Save method states that this browser download only confirms it started. |
| [data-dark-390.png](data-dark-390.png) | The same hierarchy and truth statements in Studio dark. |
| [data-light-320-200.png](data-light-320-200.png) | 320 px at 200% text. The Backup group reflows without horizontal document overflow. |
| [export-saved-light-390.png](export-saved-light-390.png) | Android adapter selected. A confirmed save reports “Data saved ✓ · Android confirmed”; the save method row names the Android file picker before the action. |
| [auto-folder-light-390.png](auto-folder-light-390.png) | Configured automatic backup shows the selected folder and last successful write. The action rows are only present when meaningful. |
| [reset-copy-light-390.png](reset-copy-light-390.png) | Reset states that JSON restores training, settings and GPS routes, while progress photos need the separate photo ZIP; both are removed from the device by Reset. |

The focused `scripts/backup-import-browser-check.mjs --required` run also covers:

- browser/PWA automatic-backup unavailability, with inapplicable folder actions hidden;
- a confirmed Android save, a started browser download, Cancel and a failed export, including timestamp behavior;
- configured folder status with the last successful write;
- a failed status request: unknown configuration, native error preserved, no implication that the folder was lost and no new-folder prompt;
- a denied automatic-backup folder;
- the Data page at 320 and 390 px with 200% text and no horizontal overflow.

Photo images remain outside the JSON backup and use the existing separate ZIP path. No archive format, schema or V5a recovery change is part of this evidence.
