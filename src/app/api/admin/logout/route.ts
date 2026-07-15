import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const cookieStore = await cookies();
  cookieStore.delete("smartinvite-admin-session");
  cookieStore.delete("smartinvite-client-session");

  const loginUrl = new URL("/login", req.url);
  return NextResponse.redirect(loginUrl);
}
