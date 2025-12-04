import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function POST(req) {
  try {
    // -------------------------
    // 🔐 Read Token from Cookie
    // -------------------------
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    // -------------------------
    // 📥 Get Body
    // -------------------------
    const { amount, method, account } = await req.json();
    if (!amount || !method || !account)
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    // LIMIT CHECK
    if (amount < 150)
      return NextResponse.json({ error: "সর্বনিম্ন 150 টাকা তুলতে পারবেন" }, { status: 400 });

    if (amount > 20000)
      return NextResponse.json({ error: "সর্বোচ্চ 20,000 টাকা তুলতে পারবেন" }, { status: 400 });

    const { db } = await getDB();
    const users = db.collection("users");
    const withdraws = db.collection("withdraws");

    const userId = new ObjectId(decoded.userId);

    // -------------------------
    // 🧍 Fetch User
    // -------------------------
    const user = await users.findOne({ _id: userId });
    if (!user)
      return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Balance Check
    if (user.balance < amount)
      return NextResponse.json({ error: "পর্যাপ্ত ব্যালেন্স নেই" }, { status: 400 });

    // -------------------------
    // 📌 DAILY LIMIT CHECK (max 3 withdraw)
    // -------------------------
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const dailyCount = await withdraws.countDocuments({
      userId,
      createdAt: { $gte: todayStart, $lte: todayEnd },
    });

    if (dailyCount >= 3)
      return NextResponse.json({
        error: "এক দিনে সর্বোচ্চ ৩ বার উত্তোলন করতে পারবেন",
      }, { status: 400 });


    // -------------------------
    // 💰 Fee Calculation
    // -------------------------
    const fee = Math.ceil(amount * 0.1);
    const finalAmount = amount - fee;


    // -------------------------
    // 💳 Deduct Balance
    // -------------------------
    await users.updateOne(
      { _id: userId },
      { $inc: { balance: -amount, withdrawCount: 1 } }
    );

    // -------------------------
    // 📥 Insert Withdraw
    // -------------------------
    await withdraws.insertOne({
      userId,
      amount,
      fee,
      finalAmount,
      method,
      account,
      status: "pending",
      createdAt: new Date(),
    });

    return NextResponse.json({
      ok: true,
      message: "Withdraw request submitted",
      withdrawAmount: amount,
    });

  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
