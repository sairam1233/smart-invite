import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminDb } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/adminGuard";

export async function POST(req: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const data = await req.json();
    const { slug } = data;

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const db = adminDb();
    const docRef = db.collection("invitations").doc(slug);
    const snap = await docRef.get();

    if (!snap.exists) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    // Remove fields we don't allow editing through this route
    const { status, clientUid, createdAt, viewCount, rsvpCount, views, ...editableFields } = data;

    await docRef.update({
      ...editableFields,
      updatedAt: new Date().toISOString(),
    });

    // Revalidate the public cache for this invitation
    revalidateTag(`invite:${slug}`, "default");

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[POST /api/admin/edit] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
