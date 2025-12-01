// app/api/auth/login/route.js
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { comparePassword, signToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const body = await req.json();
    const { mobile, password } = body;

    if (!mobile || !password) {
      return NextResponse.json(
        { error: "মোবাইল এবং পাসওয়ার্ড প্রয়োজন!" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const user = await db.collection("users").findOne({ mobile });
    if (!user) {
      return NextResponse.json(
        { error: "ব্যবহারকারী পাওয়া যায়নি" },
        { status: 401 }
      );
    }

    const valid = await comparePassword(password, user.password);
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
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
