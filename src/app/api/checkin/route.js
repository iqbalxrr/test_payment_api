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


    const today = new Date().toISOString().split("T")[0];

    const user = await db.collection("users").findOne({ _id: userId });

    if (!user)
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );

    // Already checked today?
    if (user.lastCheckin === today) {
      return NextResponse.json(
        { error: "চেক-ইন টাস্কটি সম্পূর্ণ হয়েছে!" },
        { status: 400 }
      );
    }

    const bonus = 10;

    // Update user: balance + dailyCheckinIncome + lastCheckin
    await db.collection("users").updateOne(
      { _id: userId },
      {
        $set: { lastCheckin: today },
        $inc: {
          balance: bonus,
          dailyCheckinIncome: bonus, // total checkin income
        },
      }
    );

    await otherHistory.insertOne({
      userId: user._id,
      checkin_bonus: bonus,
      createdAt: new Date(),
    });
    

    return NextResponse.json({
      ok: true,
      message: `আজকের ${bonus} টাকা বোনাস যোগ হয়েছে!`,
    });

  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
