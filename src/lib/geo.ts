import geoip from "geoip-lite";

/**
 * Extracts and resolves real geographic city/region from request headers or IP
 */
export function getClientLocation(req: Request, fallbackCity = "Tanuku, AP"): string {
  try {
    // 1. Vercel Geo headers (Production)
    const vercelCity = req.headers.get("x-vercel-ip-city");
    const vercelRegion = req.headers.get("x-vercel-ip-country-region");
    if (vercelCity) {
      const decodedCity = decodeURIComponent(vercelCity);
      return vercelRegion ? `${decodedCity}, ${vercelRegion}` : decodedCity;
    }

    // 2. Cloudflare Geo headers
    const cfCity = req.headers.get("cf-ipcity");
    const cfRegion = req.headers.get("cf-region-code");
    if (cfCity) {
      return cfRegion ? `${cfCity}, ${cfRegion}` : cfCity;
    }

    // 3. Client IP lookup via geoip-lite
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : req.headers.get("x-real-ip") || "";

    if (
      ip &&
      ip !== "127.0.0.1" &&
      ip !== "::1" &&
      !ip.startsWith("192.168.") &&
      !ip.startsWith("10.") &&
      !ip.startsWith("172.")
    ) {
      const geo = geoip.lookup(ip);
      if (geo && geo.city) {
        return geo.region ? `${geo.city}, ${geo.region}` : geo.city;
      }
    }
  } catch (err) {
    console.warn("[getClientLocation Error]", err);
  }

  // 4. Clean fallback city instead of "Unknown"
  return fallbackCity;
}
