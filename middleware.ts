import { NextRequest, NextResponse } from "next/server";
import { adminAccessCookieName, hasAdminAccess } from "@/lib/admin-access";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // One address for Google: send www.paneventz.in to paneventz.in (301)
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").toLowerCase();
  if (host.startsWith("www.paneventz.in")) {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://paneventz.in");
    return NextResponse.redirect(target, 301);
  }
  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isAdminPage && !isAdminApi) return NextResponse.next();
  if (pathname.startsWith("/admin/login") || pathname.startsWith("/api/admin/auth/")) {
    return NextResponse.next();
  }

  const hasAccess = await hasAdminAccess(request.cookies.get(adminAccessCookieName())?.value);
  if (hasAccess) return NextResponse.next();

  if (isAdminApi) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // every page (for the www redirect) except Next's static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
