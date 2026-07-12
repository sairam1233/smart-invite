import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ADMIN_SECRET = process.env.ADMIN_SECRET ?? "changeme";
const AUTH_COOKIE = "admin-auth";

/**
 * Validates the admin-auth cookie for API routes.
 * Returns null if authorized, otherwise returns a 401 NextResponse.
 */
export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE);
  if (token?.value !== ADMIN_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
