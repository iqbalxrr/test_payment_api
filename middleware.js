import { NextResponse } from "next/server";

const rateLimit = new Map();

export function middleware(req) {
  const url = req.nextUrl.clone();
  const token = req.cookies.get("token")?.value;

  // Rate Limiting Configuration
  const LIMIT = 60; // Max requests per minute
  const WINDOW_MS = 60 * 1000; // 1 minute

  if (url.pathname.startsWith('/api')) {
    const ip = req.ip || req.headers.get("x-forwarded-for") || "unknown";
    const now = Date.now();
    const clientData = rateLimit.get(ip) || { count: 0, startTime: now };

    if (now - clientData.startTime > WINDOW_MS) {
      // Reset window
      clientData.count = 1;
      clientData.startTime = now;
    } else {
      clientData.count++;
    }

    rateLimit.set(ip, clientData);

    if (clientData.count > LIMIT) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many requests, please try again later.",
          message: "Too many requests, please try again later.",
        },
        { status: 429 }
      );
    }
  }

  // Protected API list
  const protectedApi = ['/api/team', '/api/user', '/api/checkin', '/api/withdraw', '/api/deposit', '/api/my-profile'];

  if (protectedApi.some(path => req.nextUrl.pathname.startsWith(path))) {
    if (!token) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized", message: "Unauthorized" },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"], 
};
