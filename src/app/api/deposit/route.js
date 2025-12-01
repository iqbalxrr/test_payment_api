import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";
import { checkAndAddTaskReward } from "@/lib/tasks";
import { distributeReferral } from "@/lib/referral";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { amount } = await req.json();
    if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

    const { db } = await getDB();
    const users = db.collection("users");

    const userId = new ObjectId(decoded.userId);

    // Fetch user before update
    const user = await users.findOne({ _id: userId });

    // Update user depositCount & balance
    await users.updateOne(
      { _id: userId },
      { $inc: { balance: amount, depositCount: 1 , depositTotal: amount } }
    );

    // ------------------------
    // ⭐ Step-1: Handle LEVEL-1 deposit count
    // ------------------------
    if (user && user.referBy) {
      const referrerId = new ObjectId(user.referBy);

      // যদি user প্রথমবার deposit করে থাকে → তার Level-1 referrer এর level1DepositCount বাড়বে
      if ((user.depositCount || 0) === 0) {
        await users.updateOne(
          { _id: referrerId },
          { $inc: { level1DepositCount: 1 } }
        );
      }
    }
    // ------------------------

    // Step-2: Check & reward tasks (milestone)
    await checkAndAddTaskReward(userId);

    // Step-3: Normal referral commission
    await distributeReferral(userId, amount);

    return NextResponse.json({ ok: true, deposited: amount });

  } catch (err) {
    return NextResponse.json({ error: "Server Error", details: err.message }, { status: 500 });
  }
}
