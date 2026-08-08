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
      return NextResponse.json({ error: "Invalid status. Must be: draft, active, or expired" }, { status: 400 });
    }

    const db = adminDb();
    const docRef = db.collection("invitations").doc(slug);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {
      status,
      updatedAt: new Date().toISOString(),
    };

    if (status === "active") {
      updateData.activatedAt = new Date().toISOString();
    }

    await docRef.update(updateData);
    revalidateTag(`invite:${slug}`, "default");

    return NextResponse.json({ success: true, status });
  } catch (error: unknown) {
    console.error("[POST /api/admin/status] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
