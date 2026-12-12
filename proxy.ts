import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

const PUBLIC_EXACT_PATHS = new Set([
  "/",
  "/pricing",
  "/about",
  "/faq",
  "/contact",
  "/legal",
]);

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (
    PUBLIC_EXACT_PATHS.has(path) ||
    path.startsWith("/legal/") ||
    path.startsWith("/api/") ||
    path.startsWith("/invite/")
  ) {
    return NextResponse.next();
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!api/|invite/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};