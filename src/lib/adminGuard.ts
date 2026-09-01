import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

const ADMIN_SECRET = process.env.ADMIN_SECRET ?? "changeme";
const AUTH_COOKIE = "admin-auth";
const SESSION_COOKIE = "smartinvite-admin-session";

/**
 * Validates the admin session for API routes.
 * Checks smartinvite-admin-session (Firebase session cookie) with role verification,
 * and falls back to legacy admin-auth cookie if present.
 * Returns null if authorized, otherwise returns a 401 NextResponse.
 */
export async function requireAdmin() {
  const cookieStore = await cookies();

  // 1. Check Firebase Admin session cookie
  const sessionCookie = cookieStore.get(SESSION_COOKIE)?.value;
  if (sessionCookie) {
    try {
      const decoded = await adminAuth().verifySessionCookie(sessionCookie, true);
      const userDoc = await adminDb().collection("users").doc(decoded.uid).get();
      if (userDoc.exists && userDoc.data()?.role === "admin") {
        return null; // Authorized
      }
    } catch (err) {
      console.warn("[requireAdmin] Session cookie verification failed:", err);
    }
  }

  // 2. Fallback to legacy admin-auth token
  const token = cookieStore.get(AUTH_COOKIE);
  if (token?.value === ADMIN_SECRET) {
    return null; // Authorized via secret
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
