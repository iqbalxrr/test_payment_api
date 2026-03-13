import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";


export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const decoded = verifyToken(token);

    if (!decoded)
      return NextResponse.json({ error: "Invalid Token" }, { status: 401 });

    const userId = new ObjectId(decoded.userId);
    const { db } = await getDB();
     const otherHistory = db.collection("otherHistory");


    // 🕒 Bangladesh Time Logic (UTC+6)
    const now = new Date();
    const bdTimeMs = now.getTime() + (6 * 60 * 60 * 1000);
    const bdDate = new Date(bdTimeMs);
    const bdToday = bdDate.toISOString().split("T")[0]; // YYYY-MM-DD

    const bonus = 10; // Fixed 10 Taka

    // 🔥 Atomic Update: Only update if lastCheckin != bdToday
    const updateResult = await db.collection("users").updateOne(
      { 
        _id: userId, 
        lastCheckin: { $ne: bdToday } 
      },
      {
        $set: { lastCheckin: bdToday },
        $inc: {
          balance: bonus,
          dailyCheckinIncome: bonus, 
        },
      }
    );

    if (updateResult.modifiedCount === 0) {
      return NextResponse.json(
        { error: "আজকের চেক-ইন ইতিমধ্যে সম্পন্ন হয়েছে!" },
        { status: 400 }
      );
    }

    // Record History (Side Effect - Safe to do after successful user update)
    await otherHistory.insertOne({
      userId: userId, // optimized: use userId directly
      type: "daily_checkin",
      amount: bonus,
      date: bdToday,
      description: "Daily Check-in Bonus",
      createdAt: new Date(),
    });

    return NextResponse.json({
      ok: true,
      message: `অভিনন্দন! আপনি আজকের ${bonus} টাকা বোনাস পেয়েছেন।`,
    });

  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
