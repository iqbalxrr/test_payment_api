import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const admin = verifyAdminToken(token);
    if (!admin)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { withdrawId } = await req.json();

    if (!withdrawId) {
      return NextResponse.json(
        { error: "Missing withdrawId" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const withdraws = db.collection("withdraws");
    const users = db.collection("users");

    // Withdraw খুঁজে বের করা
    const w = await withdraws.findOne({ _id: new ObjectId(withdrawId) });

    if (!w) {
      return NextResponse.json(
        { error: "Withdraw not found" },
        { status: 404 }
      );
    }

    if (w.status !== "pending") {
      return NextResponse.json({ error: "Already processed" }, { status: 400 });
    }

    // Withdraw approve করা
    await withdraws.updateOne(
      { _id: w._id },
      {
        $set: {
          status: "approved",
          approvedAt: new Date(),
        },
      }
    );

    // ইউজারের totalWithdraw update করা
    await users.updateOne(
      { _id: new ObjectId(w.userId) },
      { $inc: { totalWithdraw: w.amount } }
    );

    return NextResponse.json({
      ok: true,
      message: "Withdraw approved and user total updated",
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
