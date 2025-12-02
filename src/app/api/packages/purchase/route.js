import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;

    // ⛔ Must use absolute redirect
    if (!token)
      return NextResponse.redirect(new URL("/login", req.url));

    const decoded = verifyToken(token);

    if (!decoded)
      return NextResponse.redirect(new URL("/login", req.url));

    const { packageId } = await req.json();
    const { db } = await getDB();

    const users = db.collection("users");
    const packages = db.collection("packages");
    const orders = db.collection("orders");

    // Load user
    const user = await users.findOne({ _id: new ObjectId(decoded.userId) });

    // 🚨 First deposit not done → must go to deposit
    if (!user.depositTotal || user.depositTotal <= 0) {
      return NextResponse.redirect(new URL("/deposit", req.url));
    }

    // Load package
    const pkg = await packages.findOne({ _id: new ObjectId(packageId) });

    if (!pkg)
      return NextResponse.json(
        { error: "Package not found" },
        { status: 404 }
      );

    // 🔁 Balance check
    if (user.balance < pkg.amount) {
      return NextResponse.redirect(new URL("/deposit", req.url));
    }

    // 💰 Deduct balance
    await users.updateOne(
      { _id: user._id },
      { $inc: { balance: -pkg.amount } }
    );

    // 🧾 Create order
    const order = {
      userId: user._id,
      packageId: pkg._id,
      amount: pkg.amount,
      dailyIncome: pkg.dailyIncome,
      validDays: pkg.validDays,
      totalIncome: pkg.totalIncome,
      createdAt: new Date(),
      nextPayout: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: "active",
    };

    await orders.insertOne(order);

    return NextResponse.json({ ok: true, order });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
