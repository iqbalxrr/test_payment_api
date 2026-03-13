import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const admin = verifyAdminToken(token);
    if (!admin)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const mobile = searchParams.get("mobile");

    const { db } = await getDB();

    // -------------------------------------------------------
    // ❗ CASE-1: No Mobile → Return All Users' Data per tab
    // -------------------------------------------------------
    if (!mobile) {
      const [deposits, withdraws, others] = await Promise.all([
        db.collection("deposits").find().sort({ createdAt: -1 }).toArray(),
        db.collection("withdraws").find().sort({ createdAt: -1 }).toArray(),
        db.collection("otherHistory").find().sort({ createdAt: -1 }).toArray(),
      ]);

      return NextResponse.json({
        ok: true,
        allUsers: true,
        deposits,
        withdraws,
        others,
      });
    }

    // -------------------------------------------------------
    // ❗ CASE-2: With Mobile → Return Specific User Data
    // -------------------------------------------------------
    const user = await db.collection("users").findOne({ mobile });
    if (!user)
      return NextResponse.json({ ok: false, message: "User not found" });

    const userId = new ObjectId(user._id);

    const [deposits, withdraws, others] = await Promise.all([
      db.collection("deposits").find({ userId }).sort({ createdAt: -1 }).toArray(),
      db.collection("withdraws").find({ userId }).sort({ createdAt: -1 }).toArray(),
      db.collection("otherHistory").find({ userId }).sort({ createdAt: -1 }).toArray(),
    ]);

    return NextResponse.json({
      ok: true,
      user: { mobile: user.mobile },
      deposits,
      withdraws,
      others,
    });

  } catch (err) {
    // console.log("Admin History Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
