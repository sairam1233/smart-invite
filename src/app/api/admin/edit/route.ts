import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/adminGuard";

export async function POST(req: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const {
      slug, template, lang,
      clientName, clientMobile, clientCity, clientAddress,
      amountPaid, planTier, paidAt,
      newPassword, // optional: reset client password
    } = body;

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const db = adminDb();
    const docRef = db.collection("invitations").doc(slug);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    // Optionally reset client Firebase Auth password
    if (newPassword) {
      try {
        const existing = snap.data();
        if (existing?.clientUid) {
          await adminAuth().updateUser(existing.clientUid, { password: newPassword });
        }
      } catch (authErr: unknown) {
        const msg = authErr instanceof Error ? authErr.message : "Unknown error";
        return NextResponse.json(
          { error: "Failed to create client login: " + msg },
          { status: 400 }
        );
      }
    }

    // Build update payload — only client metadata fields
    const updateData: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };

    if (template !== undefined) updateData.template = template;
    if (lang !== undefined) updateData.lang = lang;
    if (clientName !== undefined) updateData.clientName = clientName;
    if (clientMobile !== undefined) updateData.clientMobile = clientMobile;
    if (clientCity !== undefined) updateData.clientCity = clientCity;
    if (clientAddress !== undefined) updateData.clientAddress = clientAddress;
    if (amountPaid !== undefined) updateData.amountPaid = Number(amountPaid);
    if (planTier !== undefined) updateData.planTier = planTier;
    if (paidAt !== undefined) updateData.paidAt = paidAt;

    await docRef.update(updateData);

    // Optionally reset client Firebase Auth password
    if (newPassword) {
      const existing = snap.data();
      if (existing?.clientUid) {
        await adminAuth().updateUser(existing.clientUid, { password: newPassword });
      }
    }

    revalidateTag(`invite:${slug}`, "default");
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("[POST /api/admin/edit] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

