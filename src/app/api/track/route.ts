import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { getClientLocation } from "@/lib/geo";

export const dynamic = "force-dynamic";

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

    // Accurate IP and Geo Location Tracking
    const cityKey = getClientLocation(req, "Tanuku, AP");

    await adminDb().doc(`invitations/${slug}`).update({
      viewCount:                             FieldValue.increment(1),
      [`views.byDay.${yyyymmdd}`]:           FieldValue.increment(1),
      [`views.byDevice.${device}`]:          FieldValue.increment(1),
      [`views.byCity.${cityKey}`]:           FieldValue.increment(1),
    });

    return NextResponse.json({ success: true, location: cityKey });
  } catch (error: unknown) {
    console.error("[POST /api/track] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
