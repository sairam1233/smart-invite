import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminDb } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/adminGuard";

export async function POST(req: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const { slug, status } = await req.json();

    if (!slug || !status) {
      return NextResponse.json({ error: "Missing slug or status" }, { status: 400 });
    }

    if (!["draft", "active", "expired"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const db = adminDb();
    const docRef = db.collection("invitations").doc(slug);
    
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    const updateData: Record<string, any> = { 
      status, 
      updatedAt: new Date().toISOString() 
    };

    if (status === "active") {
      updateData.paidAt = new Date().toISOString();
    }

    await docRef.update(updateData);

    // Revalidate the cached page for this slug
    revalidateTag(`invite:${slug}`, "default");

    return NextResponse.json({ success: true, status });
  } catch (error: any) {
    console.error("[POST /api/admin/status] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
