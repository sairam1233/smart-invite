import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { getClientLocation } from "@/lib/geo";
import { isAdminSession } from "@/lib/adminGuard";
import { cleanLocation, cleanText, isValidSlug } from "@/lib/validate";

export const dynamic = "force-dynamic";

// ── GET /api/wishes?slug=tara ────────────────────────────────────────────────
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    if (!isValidSlug(slug)) {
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

    const cleanSlug = typeof slug === "string" ? slug.trim() : "";
    const cleanName = cleanText(name, 60);
    const cleanMessage = cleanText(message, 500);

    if (!isValidSlug(cleanSlug) || !cleanName || !cleanMessage) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = adminDb();
    const inviteRef = db.collection("invitations").doc(cleanSlug);

    // Only real, live invitations accept wishes (previously any slug created a doc)
    const snap = await inviteRef.get();
    if (!snap.exists || (snap.data()?.status !== "active" && process.env.NODE_ENV === "production")) {
      return NextResponse.json({ error: "Invitation not active or not found" }, { status: 404 });
    }

    // Automatic IP / Geo location detection (with high-precision client override if available)
    const guestLocation =
      cleanLocation(body.location || body.clientLocation) ||
      getClientLocation(req, cleanSlug === "tara" ? "Tanuku, AP" : "Unknown");

    const wishDoc = {
      name: cleanName,
      message: cleanMessage,
      location: guestLocation,
      submittedAt: new Date().toISOString(),
    };

    // 1. Add to wishes subcollection
    const wishRef = await inviteRef.collection("wishes").add(wishDoc);

    // 2. Increment wish count & location analytics on parent invitation doc
    // Nested object (not a dotted key) so a "." in the city name can't create stray fields
    await inviteRef.set(
      {
        wishCount: FieldValue.increment(1),
        views: { byCity: { [guestLocation]: FieldValue.increment(1) } },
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
    // Report the failure honestly (the guest page already shows the wish optimistically)
    return NextResponse.json({ error: "Could not save wish" }, { status: 500 });
  }
}

// ── DELETE /api/wishes ───────────────────────────────────────────────────────
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { slug, wishId } = body;

    if (!isValidSlug(slug) || typeof wishId !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(wishId)) {
      return NextResponse.json({ error: "Missing slug or wishId" }, { status: 400 });
    }

    const db = adminDb();
    const inviteRef = db.collection("invitations").doc(slug);

    // Only the invitation's owner (client dashboard) or an admin may delete wishes
    if (!(await isAdminSession()) && !(await isInvitationOwner(slug))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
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

/** True when the request carries a valid client session for the user who owns `slug`. */
async function isInvitationOwner(slug: string): Promise<boolean> {
  const sessionCookie = (await cookies()).get("smartinvite-client-session")?.value;
  if (!sessionCookie) return false;
  try {
    const { uid } = await adminAuth().verifySessionCookie(sessionCookie, true);
    const snap = await adminDb().collection("invitations").doc(slug).get();
    return snap.exists && snap.data()?.clientUid === uid;
  } catch {
    return false;
  }
}
