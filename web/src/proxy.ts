import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/admin/session";

/** Without a session there is nothing to render under /admin. The API still checks the token on every call. */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/entrar" || request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/entrar", request.url));
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
