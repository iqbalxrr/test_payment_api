import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const { db } = await getDB();
    const users = db.collection("users");
    const orders = db.collection("orders");

    const now = new Date();

    // Get all active orders
    const activeOrders = await orders
      .find({ status: "active", validDays: { $gt: 0 } })
      .toArray();

    for (const order of activeOrders) {
      // Check if payout time is reached
      if (new Date(order.nextPayout) <= now) {
        // 1️⃣ UPDATE USER BALANCE + EARNED
        await users.updateOne(
          { _id: new ObjectId(order.userId) },
          {
            $inc: {
              balance: order.dailyIncome,
              earnedIncome: order.dailyIncome,
            },
          }
        );

        // 2️⃣ UPDATE ORDER: next payout + validDays + totalIncome
        const newValidDays = order.validDays - 1;

        await orders.updateOne(
          { _id: order._id },
          {
            $set: {
              nextPayout: new Date(Date.now() + 24 * 60 * 60 * 1000),
              status: newValidDays <= 0 ? "expired" : "active",
            },
            $inc: {
              validDays: -1,
              totalIncome: -order.dailyIncome,
            },
          }
        );
      }
    }

    return NextResponse.json({
      ok: true,
      message: "Daily income executed successfully",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
