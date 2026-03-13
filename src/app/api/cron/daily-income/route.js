import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const { db } = await getDB();

    const users = db.collection("users");
    const orders = db.collection("orders");
    const otherHistory = db.collection("otherHistory");

    const now = new Date();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const activeOrders = await orders
      .find({ status: "active", validDays: { $gt: 0 } })
      .toArray();

    for (const order of activeOrders) {
      if (new Date(order.nextPayout) > now) continue;

      const userObjectId = new ObjectId(order.userId);

      // 🛑 Duplicate guard
      const alreadyPaid = await otherHistory.findOne({
        orderId: order._id,
        type: "daily_income",
        createdAt: { $gte: startOfDay },
      });

      if (alreadyPaid) continue;

      const newValidDays = order.validDays - 1;

      // 1️⃣ ORDER UPDATE
      await orders.updateOne(
        { _id: order._id },
        {
          $set: {
            nextPayout: new Date(Date.now() + 24 * 60 * 60 * 1000),
            status: newValidDays <= 0 ? "expired" : "active",
          },
          $inc: {
            validDays: -1,
            totalIncome: order.dailyIncome,
          },
        }
      );

      // 2️⃣ USER UPDATE
      await users.updateOne(
        { _id: userObjectId },
        {
          $inc: {
            balance: order.dailyIncome,
            earnedIncome: order.dailyIncome,
          },
        }
      );

      // 3️⃣ HISTORY INSERT
      await otherHistory.insertOne({
        userId: userObjectId,
        orderId: order._id,
        packageId: order.packageId,
        packageName: order.packageName,
        daily_income: order.dailyIncome,
        type: "daily_income",
        createdAt: new Date(),
      });
    }

    return NextResponse.json({
      ok: true,
      message: "Daily income processed safely",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
