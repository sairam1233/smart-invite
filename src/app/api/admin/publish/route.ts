import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/adminGuard";
import type { ClientRecord } from "@/lib/types";

export async function POST(req: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const {
      slug, template, lang,
      clientName, clientEmail, clientPassword, clientMobile, clientCity, clientAddress,
      amountPaid, planTier, paidAt, activate,
    } = body;

    if (!slug || !template || !clientEmail || !clientPassword) {
      return NextResponse.json({ error: "Missing required fields: slug, template, clientEmail, clientPassword" }, { status: 400 });
    }

    const db = adminDb();
    const docRef = db.collection("invitations").doc(slug);

    // Slug collision guard
    const snap = await docRef.get();
    if (snap.exists) {
      return NextResponse.json({ error: "This URL slug is already taken. Please add a surname or a unique number to make it unique." }, { status: 409 });
    }

    // Create Firebase Auth user for the client
    let clientUid = "";
    try {
      const userRecord = await adminAuth().createUser({
        email: clientEmail,
        password: clientPassword,
        displayName: clientName || "",
      });
      clientUid = userRecord.uid;

      // Save role lookup in users/{uid}
      await db.collection("users").doc(clientUid).set({
        role: "client",
        slug,
        email: clientEmail,
      });
    } catch (authErr: unknown) {
      const msg = authErr instanceof Error ? authErr.message : "Unknown error";
      return NextResponse.json(
        { error: "Failed to create client login: " + msg },
        { status: 400 }
      );
    }

    // Build the Firestore ClientRecord — NO invitation content here
    const record: ClientRecord = {
      slug,
      template,
      lang: lang || "en",
      status: activate === true ? "active" : "draft",
      // Client info
      clientName: clientName || "",
      clientEmail,
      clientMobile: clientMobile || "",
      clientCity: clientCity || "",
      clientAddress: clientAddress || "",
      clientUid,
      // Payment
      amountPaid: Number(amountPaid) || 0,
      planTier: planTier || "Basic",
      paidAt: paidAt || "",
      // Timestamps
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(activate === true ? { activatedAt: new Date().toISOString() } : {}),
      // Analytics (start at zero)
      viewCount: 0,
      rsvpCount: 0,
    };

    await docRef.set(record);
    revalidateTag(`invite:${slug}`, "default");

    return NextResponse.json({ success: true, slug });
  } catch (error: unknown) {
    console.error("[POST /api/admin/publish] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

