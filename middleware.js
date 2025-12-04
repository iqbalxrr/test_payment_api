import { NextResponse } from "next/server";

export function middleware(req) {
  const url = req.nextUrl.clone();
  const token = req.cookies.get("token")?.value;

  // Protected API list
  const protectedApi = ['/api/team', '/api/user', '/api/checkin', '/api/wallet'];

  if (protectedApi.some(path => req.nextUrl.pathname.startsWith(path))) {
    if (!token) {
      return NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"], // All API routes check হবে
};
