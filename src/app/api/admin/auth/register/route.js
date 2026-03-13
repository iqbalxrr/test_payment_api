
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { hashAdminPassword, signAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const { username, password, setupKey } = await req.json();

    // Master setup key check
    if (setupKey !== process.env.MASTER_ADMIN_KEY) {
      return NextResponse.json(
        { error: "Invalid setup key" },
        { status: 401 }
      );
    }

    const { db } = await getDB();
    const admins = db.collection("admins");

    const exists = await admins.findOne({ username });
    if (exists) {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 400 }
      );
    }

    const hashed = await hashAdminPassword(password);

    const result = await admins.insertOne({
      username,
      password: hashed,
      createdAt: new Date(),
    });

    // Create token
    const token = signAdminToken({
      adminId: result.insertedId.toString(),
      username,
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
      { error: "Server error", details: err.message },
      { status: 500 }
    );
  }
}
