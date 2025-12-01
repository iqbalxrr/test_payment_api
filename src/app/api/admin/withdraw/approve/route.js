
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(req) {
  try {
    const { withdrawId } = await req.json();

    if (!withdrawId) {
      return NextResponse.json({ error: "Missing withdrawId" }, { status: 400 });
    }

    const { db } = await getDB();
    const withdraws = db.collection("withdraws");

    const w = await withdraws.findOne({ _id: new ObjectId(withdrawId) });

    if (!w) {
      return NextResponse.json({ error: "Withdraw not found" }, { status: 404 });
    }

    if (w.status !== "pending") {
      return NextResponse.json({ error: "Already processed" }, { status: 400 });
    }

    await withdraws.updateOne(
      { _id: w._id },
      { $set: { status: "approved", approvedAt: new Date() } }
    );

    return NextResponse.json({ ok: true, message: "Approved" });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
