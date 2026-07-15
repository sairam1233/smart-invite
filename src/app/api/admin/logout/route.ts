import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const cookieStore = await cookies();
  cookieStore.delete("admin-auth");
  cookieStore.delete("smartinvite-admin-session");
  cookieStore.delete("smartinvite-client-session");
  cookieStore.delete("client-session");

  const homeUrl = new URL("/", req.url);
  return NextResponse.redirect(homeUrl);
}
