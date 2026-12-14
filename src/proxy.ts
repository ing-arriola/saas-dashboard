import { NextResponse } from "next/server";
import NextAuth from "next-auth";

import { authConfig } from "@/lib/auth.config";

// Decode the session cookie only. Importing `@/lib/auth` would pull `pg`
// into the edge bundle, which Netlify cannot load.
const { auth } = NextAuth({
  ...authConfig,
  providers: [],
  session: { strategy: "jwt" },
});

const publicPaths = [/^\/login\/?$/, /^\/api\/auth(\/|$)/, /^\/invite(\/|$)/, /^\/welcome\/?$/];

export const proxy = auth((request) => {
  const path = request.nextUrl.pathname;
  const isPublic = publicPaths.some((pattern) => pattern.test(path));
  if (!request.auth && !isPublic) {
    const url = new URL("/login", request.nextUrl.origin);
    if (path !== "/") url.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(url);
  }
  if (request.auth && path === "/login") {
    return NextResponse.redirect(new URL("/", request.nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
