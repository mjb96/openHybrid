# Host CSP observation — Cloudflare edge beacon injection

*Observed 19 December 2026 on production `https://openhybrid.app` during the
v1.0 readiness review. M2 records this as a host configuration observation; it
does not change application runtime code, CSP or telemetry behaviour.*

## Observation

Production HTML responses served through Cloudflare include an injected
`beacon.min.js` script from the edge (Cloudflare browser/RUM injection). The
app's strict Content-Security-Policy blocks that injected script because it is
not in `script-src`. Chromium therefore logs one console error when the edge
injects the script:

```text
Refused to load the script 'https://.../beacon.min.js' because it violates the following Content Security Policy directive: "script-src ..."
```

The beacon observed is **not** part of the openHybrid repository or runtime
bundle. The repository contains no analytics SDK, no network beacons and no
third-party runtime calls beyond the existing local-only map tile requests; the
injected script is blocked and never executes.

## Why no runtime/CSP change

- Do not relax `script-src` (or add hashes/allowlists) for a host-injected
  telemetry script. That would weaken the strict local-first privacy boundary
  and permit a script the app did not ship.
- Do not add any telemetry/analytics runtime change to "match" the host. The
  app intentionally ships zero network analytics.
- CSP, `stage-web-root.mjs` allowlist, Android origin/bridge validation and
  offline behaviour remain unchanged. This is consistent with the v1.0
  readiness review finding `V1-HOST-BEACON` (`docs/design/v1-readiness/FINDINGS.md`)
  and the production Host observation in
  `docs/design/v1-readiness/DELIVERY_STATUS.md`.

## Owner / host action (optional)

The behaviour is controlled in the Cloudflare dashboard/settings for the
`openhybrid.app` zone (edge script/beacon injection, such as Browser Insights /
Web Analytics automatic injection). If the owner wants the production console
free of the injected-beacon CSP error, disable that injection at the edge and
re-run the production smoke; otherwise the blocked request is an expected host
artefact and app error assertions continue to filter only this known host
message.

**Acceptance if host injection is disabled:** production HTML no longer
contains `beacon.min.js`, the production Chromium smoke has zero app/page
errors without filtering a beacon CSP message, and the repository CSP/script
sources remain strict and unchanged. No repository change is required for this
host-side setting.

**Status:** host configuration observation recorded; no runtime/CSP change was
made. Production host injection remains enabled until the owner changes the
Cloudflare setting.
