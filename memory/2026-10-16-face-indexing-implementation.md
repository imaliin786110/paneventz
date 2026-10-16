# Guest AI face scanner implementation — 2026-10-16

## Changes

- Added a protected server-side `/api/gallery/[slug]/face-match` endpoint. Face descriptors are no longer returned to the browser before matching; the endpoint returns only matched photo IDs and never logs the descriptor.
- Added a ten-minute, HMAC-signed scan-session cookie. Scan thumbnails require this session; original media still requires the album PIN or a successful face match.
- Increased targeted re-index resolution from 900px to 1280px and added a lower-confidence retry (`0.35`) only when the normal pass finds no face.
- Increased the unindexed guest fallback scan from 320px to 640px and added the same targeted detector retry. The global match threshold remains `0.44`.

## Verification

- `npx tsc --noEmit` passes.
- `git diff --check` passes.
- Scan-token tests pass for valid, tampered, and expired tokens.
- Existing `rehan` baseline remains 341 photos / 309 descriptor-bearing / 32 empty descriptors. The 32-photo re-index still needs to be run from the authenticated admin UI; no production data was reset or overwritten.

## Limitations

- Side-pose recall still needs a consented benchmark set before changing models or thresholds.
- The targeted retry improves indexing coverage but does not claim every profile face is detectable.
- No production deployment was performed.
