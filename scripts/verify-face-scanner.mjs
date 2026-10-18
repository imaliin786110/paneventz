import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");
const gallery = read("app/gallery/[slug]/GalleryClient.tsx");
const admin = read("app/admin/wedding-albums/[id]/page.tsx");
const matcher = read("app/api/gallery/[slug]/face-match/route.ts");
const media = read("app/api/gallery/[slug]/media/route.ts");
const photosRoute = read("app/api/gallery/[slug]/photos/route.ts");
const access = read("lib/gallery-access.ts");

assert.match(gallery, /const FACE_MATCH_THRESHOLD = 0\.44/);
assert.match(matcher, /const threshold = 0\.44/);
assert.match(admin, /const maxAttempts = 2/);
assert.match(gallery, /Retry twice instead of silently/);
assert.match(access, /function faceScanToken/);
assert.match(access, /function hasFaceScanAccess/);
assert.match(media, /Photo access is not authorized/);
assert.match(matcher, /hasFaceScanAccess/);
assert.match(photosRoute, /requestedLimit/);
assert.match(photosRoute, /nextCursor/);
assert.match(gallery, /loadMorePhotos/);
assert.match(gallery, /all", "1"/);

console.log("face scanner static verification: PASS");
console.log("threshold: 0.44 (unchanged)");
console.log("index retry attempts: 2");
console.log("signed scan-token and media authorization guards: present");
