## Outcome / approved specification

<!-- Link the bounded spec from ACCEPTANCE_CRITERIA.md; no independent redesign. -->

- Spec ID / roadmap item / owner-approved scope:
- Base commit / feature head / implementer / lead reviewer:
- User problem and observable result:
- Non-goals and out-of-scope findings (reported, not silently implemented):
- Relevant model / mutation / renderer / route owners and changed files:

## Acceptance evidence

<!-- Add one row per spec AC. Expand the F/V/D rows as relevant; N/A needs a reason. -->

| Spec AC / gate | DONE / BLOCKED / N/A | Actual evidence (test, screenshot, measured trace) |
| --- | --- | --- |
| AC1 | | |
| F1–F6 functional/interaction | | |
| V1–V6 visual/accessibility | | |
| D1–D7 data/architecture/regression | | |

- [ ] Existing Studio components and tokens reused; no competing UI, route, setting or metric. No copied Hevy/openGym code/assets/media.
- [ ] Common-path taps/keystrokes not worse without lead-approved reason; changed surfaces real-tap tested, Back/focus/scroll verified.
- [ ] Empty/partial/error/loading/offline/sparse and relevant module states checked; units, archive/calendar attribution and exact record identity correct.
- [ ] 320/390/412px, light/dark, 200% text, 44px measured targets, safe areas and relevant alternate palettes/contrast; screenshots inspected.
- [ ] No data loss/history rewrite, unauthorized network/permission/account surface or weakened verification. Exact cancel/Undo/restore tested where relevant.

## Verification

<!-- Exact commands and real results; report failures/retries and cause/evidence, not simply "passed". -->

- Targeted unit and real-browser checks:
- `npm run verify`:
- `npm run preflight` (complete static + browser inventory before PR):
- CI: web static, three browser shards + aggregate, Android, Semgrep, Cloudflare preview (links/status):
- Device-only tests not run / owner checks required:

## Data safety / compatibility

- State/schema, migrations, import/export and Undo impact:
- Android mirror/bridges, PWA offline assets and update impact:
- Dependencies, licensing, security or permissions (none or approved):

## Screenshots / traces

<!-- Link current Studio reference from DESIGN_SYSTEM.md; include inspected before/after, actual taps and relevant states. -->

## Handoff / review

- Residual risks, known issues and decisions needed from Codex/owner:
- Next bounded task; canonical roadmap and HANDOFF.md updated:
- Clean tree and lead review status:

**Do not merge until every required GitHub check is green, the lead has reviewed the spec/evidence, and the owner has authorized merge.**
