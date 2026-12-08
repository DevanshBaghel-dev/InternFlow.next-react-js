import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require an authenticated session
const protectedRoutes = [
  "/dashboard",
  "/internships",
  "/applications",
  "/work-hours",
  "/credits",
  "/profile",
  "/supervisor",
  "/admin",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionCookie =
    request.cookies.get("authjs.session-token")?.value ||
    request.cookies.get("__Secure-authjs.session-token")?.value;

  // A valid NextAuth Compact JWE always has 5 dot-separated parts
  const hasValidJweFormat =
    Boolean(sessionCookie) && sessionCookie!.split(".").length === 5;

  // If the browser has an old/corrupted cookie (not a 5-part JWE), delete it automatically
  if (sessionCookie && !hasValidJweFormat) {
    const cleanResponse = NextResponse.redirect(new URL("/login", request.url));
    cleanResponse.cookies.delete("authjs.session-token");
    cleanResponse.cookies.delete("__Secure-authjs.session-token");
    return cleanResponse;
  }

  const isLoggedIn = hasValidJweFormat;

  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // Redirect unauthenticated users trying to access dashboard routes to /login
  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};