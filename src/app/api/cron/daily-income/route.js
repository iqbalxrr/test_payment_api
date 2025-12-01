
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const { db } = await getDB();
    const users = db.collection("users");
    const orders = db.collection("orders");

    const now = new Date();

    const activeOrders = await orders.find({ status: "active" }).toArray();

    for (const order of activeOrders) {

      // যদি payout এর সময় হয়ে থাকে
      if (new Date(order.nextPayout) <= now) {

        // Add daily income to user
        await users.updateOne(
          { _id: new ObjectId(order.userId) },
          { $inc: { balance: order.dailyIncome } }
        );

        // Update order next payout
        await orders.updateOne(
          { _id: order._id },
          {
            $set: {
              nextPayout: new Date(Date.now() + 24 * 60 * 60 * 1000)
            },
            $inc: {
              validDays: -1,
              totalIncome: -order.dailyIncome
            }
          }
        );

        // Valid days finish হলে expire
        if (order.validDays - 1 <= 0) {
          await orders.updateOne(
            { _id: order._id },
            { $set: { status: "expired" } }
          );
        }
      }
    }

    return NextResponse.json({ ok: true, message: "Daily income processed" });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
