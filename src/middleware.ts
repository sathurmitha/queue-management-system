import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/register") || pathname.startsWith("/forgot-password") || pathname.startsWith("/verify-email");
  const isAdminRoute = pathname.startsWith("/admin");
  const isDashboardRoute = pathname.startsWith("/dashboard") || pathname.startsWith("/book-token") || pathname.startsWith("/my-tokens") || pathname.startsWith("/token/");

  // Allow unauthenticated access to the live tracking page if accessed directly
  // We'll protect it if they want role-based, or we can just let GraphQL handle the auth. 
  // For safety, let's protect the main dashboard and admin routes.
  const requiresAuth = isAdminRoute || isDashboardRoute;

  if (requiresAuth && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (token) {
    try {
      // Decode JWT payload (Base64)
      const payloadBase64 = token.split(".")[1];
      const payloadDecoded = atob(payloadBase64);
      const payload = JSON.parse(payloadDecoded);

      const role = payload.role;

      // If logged in user tries to visit login/register, send them to dashboard/admin
      if (isAuthRoute) {
        if (role === "ADMIN") {
          return NextResponse.redirect(new URL("/admin", request.url));
        } else {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      }

      // Restrict /admin to ADMIN role
      if (isAdminRoute && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }

    } catch (e) {
      // Invalid token format
      if (requiresAuth) {
        return NextResponse.redirect(new URL("/login", request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/book-token/:path*",
    "/my-tokens/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/verify-email"
  ]
};
