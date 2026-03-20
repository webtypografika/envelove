import { NextRequest, NextResponse } from "next/server";

// Old WordPress paths that should return 410 Gone
const GONE_PREFIXES = [
  "/wp-admin",
  "/wp-content",
  "/wp-includes",
  "/wp-json",
  "/wp-login",
  "/xmlrpc",
];

const GONE_SUFFIXES = ["/feed", "/feed/"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- 410 Gone for old WordPress junk ---
  const searchParams = request.nextUrl.searchParams;
  const hasWcAjax = searchParams.has("wc-ajax");
  const hasWpQuery = searchParams.has("p") || searchParams.has("page_id")
    || searchParams.has("post_type") || searchParams.has("product")
    || searchParams.has("product_cat");
  if (
    GONE_PREFIXES.some((p) => pathname.startsWith(p)) ||
    GONE_SUFFIXES.some((s) => pathname.endsWith(s)) ||
    hasWcAjax ||
    (hasWpQuery && pathname === "/") ||
    pathname === "/hello-world" ||
    pathname === "/hello-world/" ||
    pathname.startsWith("/elementor") ||
    pathname === "/locations.kml" ||
    pathname.startsWith("/product-category/uncategorized") ||
    (pathname.startsWith("/product-category/") && pathname.endsWith("/feed"))
  ) {
    return new NextResponse("Gone", { status: 410 });
  }

  // Skip login page and auth API
  if (pathname === "/admin/login" || pathname.startsWith("/api/admin/auth")) {
    return NextResponse.next();
  }

  // Protect admin routes
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const session = request.cookies.get("admin_session");
    if (!session) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // Protect customer account routes (redirect to login if no session)
  if (pathname.startsWith("/account")) {
    const session = request.cookies.get("customer_session");
    if (!session) {
      return NextResponse.redirect(new URL("/auth/login?redirect=/account", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/account/:path*",
    "/wp-admin/:path*",
    "/wp-content/:path*",
    "/wp-includes/:path*",
    "/wp-json/:path*",
    "/wp-login/:path*",
    "/xmlrpc/:path*",
    "/(.*)/feed",
    "/((?!api|_next|images|fonts|favicon).*)",
  ],
};
