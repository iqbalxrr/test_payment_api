// app/api/auth/login/route.js
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { comparePassword, signToken } from "@/lib/auth";

function normalizeMobile(input) {
  const digitsOnly = String(input || "").replace(/\D/g, "");
  if (digitsOnly.startsWith("88") && digitsOnly.length === 13) {
    return digitsOnly.slice(2);
  }
  return digitsOnly;
}

export async function POST(req) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const mobile = normalizeMobile(body?.mobile);
    const password = String(body?.password || "");

    if (!mobile || !password) {
      return NextResponse.json(
        { error: "মোবাইল এবং পাসওয়ার্ড প্রয়োজন!" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const user = await db
      .collection("users")
      .findOne({ $or: [{ mobile }, { mobile: body?.mobile }] });
    if (!user) {
      return NextResponse.json(
        { error: "ব্যবহারকারী পাওয়া যায়নি" },
        { status: 401 }
      );
    }

    if (!user.password || typeof user.password !== "string") {
      return NextResponse.json(
        { error: "এই অ্যাকাউন্টের পাসওয়ার্ড সেট করা নেই" },
        { status: 401 }
      );
    }

    let valid = false;
    try {
      valid = await comparePassword(password, user.password);
    } catch {
      valid = false;
    }

    if (!valid) {
      return NextResponse.json(
        { error: "ভুল পাসওয়ার্ড" },
        { status: 401 }
      );
    }

    const token = signToken({
      userId: user._id.toString(),
      mobile,
    });

    // ✅ Set HTTP-only cookie
    const secure = process.env.NODE_ENV === "production"; // only secure in production
    const res = NextResponse.json({ ok: true });
    res.cookies.set("token", token, {
      httpOnly: true,
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      sameSite: "lax",
    });

    return res;

  } catch (err) {
    console.error("[Auth Signin] Error:", err);

    if (err?.code === "AUTH_CONFIG_MISSING") {
      return NextResponse.json(
        { error: "Authentication config missing: JWT_SECRET" },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
