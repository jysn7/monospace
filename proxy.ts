import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/session";

const PUBLIC = ["/login", "/forgot-password", "/set-password", "/auth/callback", "/forbidden", "/auth/confirm"];
const PUBLIC_PREFIXES = ["/(public)", "/_next", "/favicon.ico"];

function isPublic(pathname: string) {
  if (PUBLIC.includes(pathname)) return true;
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return true;
  if (/\.(svg|png|jpg|jpeg|gif|webp|ico)$/.test(pathname)) return true;
  return false;
}

export async function proxy(request: NextRequest) {
  const { response, user, supabase } = await updateSession(request);
  const { pathname } = request.nextUrl;

  // Unauthenticated → login
  if (!user && !isPublic(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // Authenticated at /login → bounce to their home
  if (user && pathname === "/login") {
    const { data: ctx } = await supabase.rpc("get_my_context");
    const c = ctx as { staff?: unknown[]; client?: unknown[] } | null;
    const url = request.nextUrl.clone();
    url.pathname = c?.staff?.length ? "/admin" : c?.client?.length ? "/portal" : "/forbidden";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Root → role home
  if (user && pathname === "/") {
    const { data: ctx } = await supabase.rpc("get_my_context");
    const c = ctx as { staff?: unknown[]; client?: unknown[] } | null;
    const url = request.nextUrl.clone();
    url.pathname = c?.staff?.length ? "/admin" : c?.client?.length ? "/portal" : "/forbidden";
    return NextResponse.redirect(url);
  }

  // must_change_password gate
  if (user && !isPublic(pathname) && pathname !== "/set-password") {
    const { data: needsChange } = await supabase.rpc("needs_password_change");
    if (needsChange) {
      const url = request.nextUrl.clone();
      url.pathname = "/set-password";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};