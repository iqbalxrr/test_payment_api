// File: /api/packages/purchase/route.js
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) return NextResponse.redirect(new URL("/signin", req.url));

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.redirect(new URL("/signin", req.url));

    const { packageId } = await req.json();
    const { db } = await getDB();

    const users = db.collection("users");
    const packages = db.collection("packages");
    const orders = db.collection("orders");

    const user = await users.findOne({ _id: new ObjectId(decoded.userId) });
    const pkg = await packages.findOne({ _id: new ObjectId(packageId) });

    if (!pkg)
      return NextResponse.json({ error: "Package not found" }, { status: 404 });

    // First Deposit Required
if (!user.depositTotal || user.depositTotal <= 0) {
      return NextResponse.json({ 
        ok: false, 
        action: "REDIRECTION",
        url: `/deposit?packageId=${packageId}&amount=${pkg.amount}` 
      }, { status: 200 }); // status 200 ই রাখুন যাতে ফ্রন্টএন্ড সহজে ধরে
    }

    // Balance Check
if (user.balance < pkg.amount) {
      return NextResponse.json({ 
        ok: false, 
        action: "REDIRECTION",
        url: `/deposit?packageId=${pkg._id}&amount=${pkg.amount}` 
      }, { status: 200 });
    }

    // Deduct Balance
    await users.updateOne(
      { _id: user._id },
      { $inc: { balance: -pkg.amount } }
    );

    // Create Order
    const order = {
      userId: user._id,
      packageId: pkg._id,
      packageName: pkg.name,
      amount: pkg.amount,
      dailyIncome: pkg.dailyIncome,
      validDays: pkg.validDays,
      totalIncome: pkg.totalIncome,
      createdAt: new Date(),
      nextPayout: new Date(Date.now() + 86400000),
      status: "active",
    };

    await orders.insertOne(order);

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
