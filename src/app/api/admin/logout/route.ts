import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const AUTH_COOKIE = "admin-auth";

export async function GET(req: Request) {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);

  const loginUrl = new URL("/admin/login", req.url);
  return NextResponse.redirect(loginUrl);
}
