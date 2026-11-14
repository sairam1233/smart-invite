import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // If visiting /login, redirect to dashboard if already logged in
  if (pathname === "/login") {
    // A page found the session cookie invalid/revoked: clear it, otherwise
    // /login -> /dashboard -> /login loops forever.
    if (req.nextUrl.searchParams.has("expired")) {
      const res = NextResponse.next();
      res.cookies.delete("smartinvite-admin-session");
      res.cookies.delete("smartinvite-client-session");
      return res;
    }
    const adminSession = req.cookies.get("smartinvite-admin-session");
    if (adminSession) return NextResponse.redirect(new URL("/admin", req.url));
    const clientSession = req.cookies.get("smartinvite-client-session");
    if (clientSession) return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Protect Admin Dashboard
  if (pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) {
    const adminSession = req.cookies.get("smartinvite-admin-session");
    if (!adminSession) {
      const loginUrl = new URL("/login", req.url);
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
    "/dashboard/:path*",
    "/login"
  ],
};
