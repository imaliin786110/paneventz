# Guest AI scanner validation — 2026-10-16

## Scope

Local-only validation of commits `6b25795`, `d31489c`, and `160b345`. No production deployment and no Drive originals modified.

## Evidence

- Rehan album: 342 rows, 341 photographs, 1 video.
- 309 photographs contain descriptors; 32 remain empty. Exact baseline set: 0/32 recovered.
- All 32 pending Drive thumbnails returned HTTP 200. No Drive access failures observed; average concurrent fetch latency was approximately 1266 ms.
- Read-only visual review found 29 pending images without a visible face (documents, room, hands, cake). Three contain visible faces: 139 (two side profiles), 231 (partially occluded/profile), and 322 (front-facing portrait).
- Image dimensions: 31 at 2048x1365 and one at 2048x3072. Resolution is not the common failure cause.
- The database stores descriptor arrays and face counts, but not detector confidence or failure reason; confidence telemetry cannot be reconstructed after the fact.
- No authenticated local admin browser session was available, so indexing was not triggered and no database rows were written.
- `npm test` passed after adding non-interactive `tsc --noEmit` lint and static scanner checks. `node scripts/verify-face-scanner.mjs` passed.
- Signed token helper: valid token accepted; expired, tampered, and cross-album tokens rejected.
- Static vector microbenchmark: 792,000 comparisons in 68.69 ms (~11.5M comparisons/s). This is not end-to-end camera latency.

## Root-cause hypothesis

The remaining empty descriptors are predominantly non-face media, with a small set of real face-bearing photos requiring an actual detector run to distinguish pose/occlusion failure. Current persistence does not retain enough telemetry to identify detector confidence retrospectively.

## Remaining manual validation

1. Authenticate to the local admin panel, run the existing Rehan index action once, and capture per-photo outcomes.
2. Build a consented front/left/right/three-quarter/group evaluation set and measure recall, false matches, and latency.
3. Exercise original-media authorization and browser behavior on desktop, Android, and iPhone.

