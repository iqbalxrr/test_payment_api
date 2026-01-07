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
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { amount, method, account } = await req.json();

    // ⏰ Time check
    const now = new Date();
    const bdHour = (now.getUTCHours() + 6) % 24;

    if (bdHour < 8 || bdHour >= 20) {
      return NextResponse.json(
        { error: "উত্তোলন সময় সীমা শেষ (সকাল ৮টা - রাত ৮টা)" },
        { status: 400 }
      );
    }

    if (!amount || !method || !account) {
      return NextResponse.json({ error: "সব তথ্য দিতে হবে" }, { status: 400 });
    }

    if (amount < 120 || amount > 20000) {
      return NextResponse.json(
        { error: "Amount must be 120–20000" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const users = db.collection("users");
    const user = await users.findOne({ _id: new ObjectId(decoded.userId) });

    const depositCount = user?.depositCount;

    if (depositCount === 0) {
      return NextResponse.json(
        { error: "উত্তোলন করার জন্য প্রথমে পণ্য কেনা আবশ্যক" },
        { status: 400 }
      );
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const fee = Math.ceil(amount * 0.1);
    const finalAmount = amount - fee;

    await users.updateOne({ _id: user._id }, { $inc: { balance: -amount } });

    await db.collection("withdraws").insertOne({
      userId: user._id,
      amount,
      fee,
      finalAmount,
      method,
      account,
      status: "pending",
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
