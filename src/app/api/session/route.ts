import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

export async function POST(req: Request) {
  try {
    const { idToken } = await req.json();
    if (!idToken) {
      return NextResponse.json({ error: "No ID token provided" }, { status: 400 });
    }

    // Verify token
    const decodedToken = await adminAuth().verifyIdToken(idToken);
    const uid = decodedToken.uid;

    // Fetch user role from Firestore
    const userDoc = await adminDb().collection("users").doc(uid).get();
    const userData = userDoc.data();
    const role = userData?.role || "client"; // Default to client if no role found

    // Set session expiration to 7 days
    const expiresIn = 60 * 60 * 24 * 7 * 1000;
    
    // Create session cookie
    const sessionCookie = await adminAuth().createSessionCookie(idToken, { expiresIn });
    
    const cookieStore = await cookies();
    const cookieName = role === "admin" ? "smartinvite-admin-session" : "smartinvite-client-session";
    
    cookieStore.set(cookieName, sessionCookie, {
      maxAge: expiresIn / 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "lax",
    });

    return NextResponse.json({ success: true, role });
  } catch (error) {
    console.error("[POST /api/session] Error:", error);
    return NextResponse.json({ error: "Unauthorized request" }, { status: 401 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("admin-auth");
  cookieStore.delete("smartinvite-admin-session");
  cookieStore.delete("smartinvite-client-session");
  return NextResponse.json({ success: true });
}
