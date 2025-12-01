import { verifyToken } from "@/lib/auth";
import { NextResponse } from "next/server";


export function middleware(req) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;

  // protected route list
  const protectedPaths = ["/dashboard", "/profile"];

  // যদি route protected না হয় → allow
  if (!protectedPaths.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // cookie থেকে token read
  const token = req.cookies.get("token")?.value;

  // token missing বা invalid → redirect login
  if (!token || !verifyToken(token)) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // token valid → allow
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*"], // protected route pattern
};
