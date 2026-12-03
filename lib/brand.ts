// Brand naming used in titles, social cards and structured data.
// paneventz.in is the wedding photography & films studio of Pan Eventz (paneventz.com).
// People search for "Pan Eventz" / "Pan Events" (two words), so every title carries that spelling.

export const BRAND = "Pan Eventz Weddings";
export const PARENT_BRAND = "Pan Eventz";
export const PARENT_URL = "https://paneventz.com";
export const SITE_URL = "https://paneventz.in";
export const BRAND_ALIASES = ["Paneventz", "Pan Events", "Pan Eventz", "Pan Events Weddings", "Paneventz Studio"];

export const DEFAULT_HOME_TITLE = `${BRAND} | Luxury Wedding Photography & Cinematic Films`;

/** Makes sure a page title contains "Pan Eventz" (two words) once. */
export function brandTitle(title?: string | null): string {
  const t = (title || "").trim();
  if (!t) return DEFAULT_HOME_TITLE;
  if (/pan\s+eventz/i.test(t)) return t;
  if (/Paneventz(\s+(Studio|Journal))?/i.test(t)) {
    return t.replace(/Paneventz(\s+(Studio|Journal))?/i, BRAND);
  }
  return `${t} | ${BRAND}`;
}

/** Studio name shown as og:site_name; keeps the two-word spelling. */
export function brandName(name?: string | null): string {
  const n = (name || "").trim();
  if (!n || /^paneventz(\s+studio)?$/i.test(n)) return BRAND;
  return n;
}
