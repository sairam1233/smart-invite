import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

const SESSION_COOKIE = "smartinvite-admin-session";

/**
 * Validates the admin session for API routes.
 * Checks smartinvite-admin-session (Firebase session cookie) with role verification.
 * Returns null if authorized, otherwise returns a 401 NextResponse.
 */
export async function requireAdmin() {
  if (await isAdminSession()) return null; // Authorized
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

/**
 * Same checks as requireAdmin(), as a boolean — for server-rendered admin pages.
 * proxy.ts only checks that the cookie EXISTS, so every admin page must call this.
 */
export async function isAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();

  // 1. Check Firebase Admin session cookie
  const sessionCookie = cookieStore.get(SESSION_COOKIE)?.value;
  if (sessionCookie) {
    try {
      const decoded = await adminAuth().verifySessionCookie(sessionCookie, true);
      const userDoc = await adminDb().collection("users").doc(decoded.uid).get();
      if (userDoc.exists && userDoc.data()?.role === "admin") {
        return true;
      }
    } catch (err) {
      console.warn("[requireAdmin] Session cookie verification failed:", err);
    }
  }

  // The legacy "admin-auth" = ADMIN_SECRET cookie fallback was removed: nothing sets that
  // cookie any more, and a guessable secret would have granted full admin access.
  return false;
}
