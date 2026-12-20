import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function hasStaffCookie(request: NextRequest) {
  return request.cookies.getAll().some(
    (cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("auth-token"),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/entrar") {
    if (!hasStaffCookie(request)) {
      return NextResponse.redirect(new URL("/admin/entrar", request.url));
    }
  }

  if (pathname.startsWith("/morador") && pathname !== "/morador/entrar") {
    if (!request.cookies.has("resident_session")) {
      return NextResponse.redirect(new URL("/morador/entrar", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/morador", "/morador/:path*"],
};
