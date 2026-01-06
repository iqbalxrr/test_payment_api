import { NextResponse } from "next/server";

export async function POST() {
  const res = NextResponse.json({ ok: true, message: "Logged out" });

  // কুকি ক্লিয়ার করার সময় expires এবং maxAge দুটোই সেট করা ভালো
  res.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0), 
    maxAge: 0,
    sameSite: "lax",
  });

  res.headers.set('Cache-Control', 'no-store, max-age=0');

  return res;
}