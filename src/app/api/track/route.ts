import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { slug } = data;

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    // Date key: YYYYMMDD
    const yyyymmdd = new Date().toISOString().split("T")[0].replace(/-/g, "");

    // Device detection from user-agent
    const ua = req.headers.get("user-agent") || "";
    const isMobile = /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(ua);
    const device = isMobile ? "mobile" : "desktop";

    // City tracking via Vercel geo headers (free, built into every Vercel request)
    // Falls back to "Unknown" in localhost dev mode
    const city    = req.headers.get("x-vercel-ip-city")    || "";
    const region  = req.headers.get("x-vercel-ip-region")  || "";
    // Build a readable city key: "Hyderabad, Telangana" or just "Hyderabad" or "Unknown"
    const cityKey = city
      ? (region ? `${decodeURIComponent(city)}, ${decodeURIComponent(region)}` : decodeURIComponent(city))
      : "Unknown";

    await adminDb().doc(`invitations/${slug}`).update({
      viewCount:                             FieldValue.increment(1),
      [`views.byDay.${yyyymmdd}`]:           FieldValue.increment(1),
      [`views.byDevice.${device}`]:          FieldValue.increment(1),
      [`views.byCity.${cityKey}`]:           FieldValue.increment(1),
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[POST /api/track] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
