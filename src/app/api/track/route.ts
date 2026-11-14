import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldPath, FieldValue } from "firebase-admin/firestore";
import { getClientLocation } from "@/lib/geo";
import { cleanLocation, isValidSlug } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { slug } = data;

    if (!isValidSlug(slug)) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    // Date key: YYYYMMDD
    const yyyymmdd = new Date().toISOString().split("T")[0].replace(/-/g, "");

    // Device detection from user-agent
    const ua = req.headers.get("user-agent") || "";
    const isMobile = /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(ua);
    const device = isMobile ? "mobile" : "desktop";

    // Accurate IP and Geo Location Tracking
    // Headers like cf-ipcity can be sent by anyone, so clean before using as a map key
    const cityKey = cleanLocation(getClientLocation(req, slug === "tara" ? "Tanuku, AP" : "Unknown")) || "Unknown";

    // update() fails on a missing doc, so unknown slugs can't create invitations
    await adminDb().doc(`invitations/${slug}`).update(
      "viewCount", FieldValue.increment(1),
      new FieldPath("views", "byDay", yyyymmdd), FieldValue.increment(1),
      new FieldPath("views", "byDevice", device), FieldValue.increment(1),
      new FieldPath("views", "byCity", cityKey), FieldValue.increment(1),
    );

    return NextResponse.json({ success: true, location: cityKey });
  } catch (error: unknown) {
    console.error("[POST /api/track] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
