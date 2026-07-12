import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect Admin Dashboard
  if (pathname.startsWith("/admin") && !pathname.startsWith("/api/admin") && !pathname.startsWith("/admin/login")) {
    const adminSession = req.cookies.get("smartinvite-admin-session");
    if (!adminSession) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect Admin APIs
  if (pathname.startsWith("/api/admin")) {
    const adminSession = req.cookies.get("smartinvite-admin-session");
    if (!adminSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  // Protect Client Dashboard
  if (pathname.startsWith("/dashboard")) {
    const clientSession = req.cookies.get("smartinvite-client-session");
    if (!clientSession) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/dashboard/:path*"
  ],
};
