import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Invalid Token" }, { status: 401 });
    }

    const { amount, method, account } = await req.json();

    if (!amount || !method || !account) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (amount < 150 || amount > 20000) {
      return NextResponse.json({ error: "Amount must be 150–20000" }, { status: 400 });
    }

    const { db } = await getDB();
    const users = db.collection("users");

    const user = await users.findOne({ _id: new ObjectId(payload.userId) });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.balance < amount) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const fee = Math.ceil(amount * 0.1);
    const finalAmount = amount - fee;

    // Deduct balance
    await users.updateOne(
      { _id: user._id },
      { $inc: { balance: -amount } }
    );

    // Insert record
    const withdrawData = {
      userId: user._id,
      amount,
      fee,
      finalAmount,
      method,
      account,
      status: "pending",
      createdAt: new Date()
    };

    const result = await db.collection("withdraws").insertOne(withdrawData);

    return NextResponse.json({ ok: true, withdrawId: result.insertedId });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
