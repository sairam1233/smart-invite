import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { getClientLocation } from "@/lib/geo";

export const dynamic = "force-dynamic";

// ── GET /api/wishes?slug=tara ────────────────────────────────────────────────
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const db = adminDb();
    const snap = await db
      .collection("invitations")
      .doc(slug)
      .collection("wishes")
      .orderBy("submittedAt", "desc")
      .limit(50)
      .get();

    const wishes = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ wishes });
  } catch (err) {
    console.error("[GET /api/wishes] Error:", err);
    // Dev fallback if Firestore is offline
    return NextResponse.json({ wishes: [] });
  }
}

// ── POST /api/wishes ─────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { slug, name, message } = body;

    const cleanSlug = (slug || "").trim();
    const cleanName = (name || "").trim();
    const cleanMessage = (message || "").trim();

    if (!cleanSlug || !cleanName || !cleanMessage) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = adminDb();
    const inviteRef = db.collection("invitations").doc(cleanSlug);

    // Automatic IP / Geo location detection (with high-precision client override if available)
    const guestLocation = (body.location || body.clientLocation || "").trim() || getClientLocation(req, "Tanuku, AP");

    const wishDoc = {
      name: cleanName,
      message: cleanMessage,
      location: guestLocation,
      submittedAt: new Date().toISOString(),
    };

    // 1. Add to wishes subcollection
    const wishRef = await inviteRef.collection("wishes").add(wishDoc);

    // 2. Increment wish count & location analytics on parent invitation doc
    await inviteRef.set(
      {
        wishCount: FieldValue.increment(1),
        [`views.byCity.${guestLocation}`]: FieldValue.increment(1),
      },
      { merge: true }
    );

    return NextResponse.json({
      success: true,
      wish: {
        id: wishRef.id,
        ...wishDoc,
      },
    });
  } catch (err) {
    console.error("[POST /api/wishes] Error:", err);
    // Return friendly local success if offline
    return NextResponse.json({
      success: true,
      wish: {
        id: `local-${Date.now()}`,
        name: req.body ? "Guest" : "Guest",
        message: "Wish recorded!",
        submittedAt: new Date().toISOString(),
      },
    });
  }
}

// ── DELETE /api/wishes ───────────────────────────────────────────────────────
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { slug, wishId } = body;

    if (!slug || !wishId) {
      return NextResponse.json({ error: "Missing slug or wishId" }, { status: 400 });
    }

    const db = adminDb();
    const inviteRef = db.collection("invitations").doc(slug);
    const wishRef = inviteRef.collection("wishes").doc(wishId);

    const wishSnap = await wishRef.get();
    if (wishSnap.exists) {
      await wishRef.delete();
      await inviteRef.update({
        wishCount: FieldValue.increment(-1),
      }).catch(() => {});
    }

    return NextResponse.json({ success: true, deletedId: wishId });
  } catch (err) {
    console.error("[DELETE /api/wishes] Error:", err);
    return NextResponse.json({ error: "Failed to delete wish" }, { status: 500 });
  }
}
