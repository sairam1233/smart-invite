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

    // Get current date in YYYYMMDD format
    const date = new Date();
    const yyyymmdd = date.toISOString().split("T")[0].replace(/-/g, "");
    
    // Basic device detection from user-agent
    const userAgent = req.headers.get("user-agent") || "";
    const isMobile = /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(userAgent);
    const device = isMobile ? "mobile" : "desktop";

    // Update counters in Firestore
    await adminDb().doc(`invitations/${slug}`).update({
      viewCount: FieldValue.increment(1),
      [`views.byDay.${yyyymmdd}`]: FieldValue.increment(1),
      [`views.byDevice.${device}`]: FieldValue.increment(1),
      // byCity would require geo-ip lookups, omitted for simplicity unless requested
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[POST /api/track] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
