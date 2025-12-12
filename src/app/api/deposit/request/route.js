// File: /api/deposit/request/route.js
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { amount, trxId, method, packageId } = await req.json();

    if (!amount || amount <= 0)
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

    const { db } = await getDB();
    const deposits = db.collection("deposits");


      // ---------------------------------------------------------
    // 🚫 CHECK: SAME trxId already used?
    // ---------------------------------------------------------
    const existing = await deposits.findOne({ trxId: trxId });

    if (existing) {
      return NextResponse.json(
        {
          error: "This transaction ID has already been used!",
          used: true
        },
        { status: 400 }
      );
    }

    await deposits.insertOne({
      userId: new ObjectId(decoded.userId),
      amount,
      trxId,
      method,
      packageId,
      status: "pending",
      createdAt: new Date(),
    });

    return NextResponse.json({
      ok: true,
      message: "Deposit request submitted!",
    });

  } catch (err) {
    return NextResponse.json({ error: "Server Error", details: err.message }, { status: 500 });
  }
}
