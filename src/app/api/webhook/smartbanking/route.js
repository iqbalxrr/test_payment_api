import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import crypto from "crypto";

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const headersList = req.headers;
    const signature = headersList.get("x-signature") || headersList.get("signature"); 

    const apiKey = process.env.SMARTBANKING_API_KEY;

    if (apiKey && signature) {
      const hmac = crypto.createHmac("sha256", apiKey).update(rawBody).digest("hex");
      if (hmac !== signature) {
        console.error("Webhook signature mismatch:", { expected: hmac, received: signature });
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (e) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { status, reference, transaction_id } = payload;

    if (!reference) {
      return NextResponse.json({ error: "Missing reference" }, { status: 400 });
    }

    const { db } = await getDB();
    const withdraws = db.collection("withdraws");
    const users = db.collection("users");

    let withdrawId;
    try {
        withdrawId = new ObjectId(reference);
    } catch(err) {
        return NextResponse.json({ error: "Invalid reference ID" }, { status: 400 });
    }

    const w = await withdraws.findOne({ _id: withdrawId });

    if (!w) {
      return NextResponse.json({ error: "Withdraw not found" }, { status: 404 });
    }

    // Check if already processed (Idempotency)
    if (w.status !== "pending") {
      return NextResponse.json({ ok: true, message: "Already processed" });
    }

    const successStatuses = ["success", "SUCCESS", "COMPLETED", "completed"];
    const failureStatuses = ["failed", "FAILED", "rejected", "REJECTED"];

    if (successStatuses.includes(status)) {
      await withdraws.updateOne(
        { _id: w._id },
        {
          $set: {
            status: "approved",
            transactionId: transaction_id || w.transactionId,
            approvedAt: new Date(),
          },
        }
      );

      await users.updateOne(
        { _id: new ObjectId(w.userId) },
        { $inc: { totalWithdraw: w.amount } }
      );
    } else if (failureStatuses.includes(status)) {
      await withdraws.updateOne(
        { _id: w._id },
        {
          $set: {
            status: "failed",
            transactionId: transaction_id || w.transactionId,
            failedAt: new Date(),
            failureReason: payload.message || payload.error || "Failed by gateway"
          },
        }
      );

      // Refund the full deducted amount to user
      await users.updateOne(
        { _id: new ObjectId(w.userId) },
        { $inc: { balance: w.amount } }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("SmartBanking Webhook Error:", err);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
