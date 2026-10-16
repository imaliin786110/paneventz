import { createHmac, timingSafeEqual } from "crypto";

const cookieName = (slug: string) => `paneventz_gallery_${slug}`;
const faceCookieName = (slug: string) => `paneventz_face_${slug}`;
const scanCookieName = (slug: string) => `paneventz_scan_${slug}`;

function secret(): string {
  const value =
    process.env.GALLERY_SESSION_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.APP_KEY;

  if (!value) {
    throw new Error("GALLERY_SESSION_SECRET or NEXTAUTH_SECRET must be configured.");
  }

  return value;
}

export function galleryAccessToken(slug: string, pin: string): string {
  return createHmac("sha256", secret()).update(`${slug}:${pin}`).digest("hex");
}

export function galleryAccessCookieName(slug: string): string {
  return cookieName(slug);
}

/** Short-lived browser proof created after the guest's local face match. */
export function faceAccessCookieName(slug: string): string {
  return faceCookieName(slug);
}

export function faceAccessToken(slug: string): string {
  return createHmac("sha256", secret()).update(`${slug}:face-match`).digest("hex");
}

export function faceScanToken(slug: string, expiresAt: number): string {
  return createHmac("sha256", secret()).update(`${slug}:scan:${expiresAt}`).digest("hex") + `.${expiresAt}`;
}

export function hasFaceScanAccess(slug: string, token?: string): boolean {
  if (!token) return false;
  const [signature, expiry] = token.split(".");
  const expiresAt = Number(expiry);
  if (!signature || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = Buffer.from(faceScanToken(slug, expiresAt).split(".")[0]);
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function faceScanCookieName(slug: string): string {
  return scanCookieName(slug);
}

export function hasFaceAccess(slug: string, token?: string): boolean {
  if (!token) return false;
  const expected = Buffer.from(faceAccessToken(slug));
  const actual = Buffer.from(token);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function hasGalleryAccess(slug: string, pin: string | null, token?: string): boolean {
  if (!pin) return true;
  if (!token) return false;

  const expected = galleryAccessToken(slug, pin);
  const actual = Buffer.from(token);
  const expectedBuffer = Buffer.from(expected);

  return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
}
