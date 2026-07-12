import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/adminGuard";
import type { InviteData } from "@/lib/types";



export async function POST(req: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const data = await req.json() as Partial<InviteData>;
    const { slug, clientEmail, clientPassword, clientMobile } = data as { slug?: string; clientEmail?: string; clientPassword?: string; clientMobile?: string };

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const db = adminDb();
    const docRef = db.collection("invitations").doc(slug);
    
    // Slug collision guard
    const snap = await docRef.get();
    if (snap.exists) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    }

    let clientUid = "";
    
    // Create Firebase Auth user for the client if email and password are provided
    if (clientEmail && clientPassword) {
      try {
        const userRecord = await adminAuth().createUser({
          email: clientEmail,
          password: clientPassword,
        });
        clientUid = userRecord.uid;
        
        // Save role lookup
        await db.collection("users").doc(clientUid).set({
          role: "client",
          slug: slug,
          email: clientEmail,
          mobile: clientMobile || "",
        });
        
        data.clientUid = clientUid;
      } catch (authErr: any) {
        return NextResponse.json({ error: "Failed to create client Auth user: " + authErr.message }, { status: 400 });
      }
    }

    // Build the full invitation document
    const inviteDoc: InviteData = {
      ...(data as InviteData),
      status: "draft",
      clientUid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 0,
      rsvpCount: 0,
    };
    
    // Clean up before saving
    const { ...docToSave } = data as any;
    
    await docRef.set({
      ...docToSave,
      status: "draft",
      clientUid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 0,
      rsvpCount: 0,
    });

    revalidateTag(`invite:${slug}`, "default");

    return NextResponse.json({ 
      success: true, 
      slug 
    });
  } catch (error: any) {
    console.error("[POST /api/admin/publish] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
