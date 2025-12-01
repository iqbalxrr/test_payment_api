import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function POST(req) {
  try {
    // 🔥 Token from cookies
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Verify JWT
    const decoded = verifyToken(token);
    if (!decoded)
      return NextResponse.json({ error: "Invalid Token" }, { status: 401 });

    const userId = new ObjectId(decoded.userId);

    const { db } = await getDB();

    const today = new Date().toISOString().split("T")[0];

    // Check if already checked in today
    const checkin = await db
      .collection("checkins")
      .findOne({ userId, date: today });

    if (checkin)
      return NextResponse.json(
        { error: "Already checked in today" },
        { status: 400 }
      );

    // Insert checkin record
    await db.collection("checkins").insertOne({
      userId,
      date: today,
      bonus: 10,
      createdAt: new Date(),
    });

    // Add bonus to user
    await db.collection("users").updateOne(
      { _id: userId },
      { $inc: { balance: 10 } }
    );

    return NextResponse.json({
      ok: true,
      message: "১০ টাকা বোনাস যুক্ত হয়েছে!",
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
