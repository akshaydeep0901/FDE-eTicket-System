import { NextResponse, type NextRequest } from "next/server";
import { SESSION_INDICATOR_COOKIE } from "@/lib/constants";

const PROTECTED_PATHS = ["/checkout", "/orders"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requiresAuth = PROTECTED_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!requiresAuth) {
    return NextResponse.next();
  }

  const hasSession = request.cookies.get(SESSION_INDICATOR_COOKIE)?.value === "1";
  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/checkout/:path*", "/orders/:path*"],
};
