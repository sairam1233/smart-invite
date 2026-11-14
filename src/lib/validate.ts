// Input hygiene for the public guest APIs (/api/rsvp, /api/wishes, /api/track).

/** Slugs are lowercase words joined by hyphens, e.g. "harsha-preethika". Blocks "/" path tricks. */
export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(slug);
}

/** Trim, drop control characters and cap the length. Returns "" for non-strings. */
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

/** Guest location ("City, Region"): letters, digits, spaces and , . ' ( ) - only. */
export function cleanLocation(value: unknown): string {
  return cleanText(value, 60).replace(/[^\p{L}\p{N} ,.'()-]/gu, "").trim();
}
