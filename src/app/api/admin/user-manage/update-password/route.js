import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { hashPassword, verifyToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: "Invalid Token" }, { status: 401 });

    // Optional: Add strict Admin Role check here if needed

    const { userId, newPassword } = await req.json();

    if (!userId || !newPassword) {
      return NextResponse.json({ error: "User ID and New Password required" }, { status: 400 });
    }

    if (newPassword.length < 6) {
        return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const { db } = await getDB();
    const users = db.collection("users");

    const hashedPassword = await hashPassword(newPassword);

    const result = await users.updateOne(
      { _id: new ObjectId(userId) },
      { $set: { password: hashedPassword } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, message: "Password updated successfully" });

  } catch (err) {
    console.error("Admin Password Update Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
