
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { compareAdminPassword, signAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username & password required" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const admin = await db.collection("admins").findOne({ username });

    if (!admin) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const valid = await compareAdminPassword(password, admin.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Create new token
    const token = signAdminToken({
      adminId: admin._id.toString(),
      username: admin.username,
      role: "admin",
    });

    const secure = process.env.NODE_ENV === "production";
    const res = NextResponse.json({ ok: true });

    res.cookies.set("adminToken", token, {
      httpOnly: true,
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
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
