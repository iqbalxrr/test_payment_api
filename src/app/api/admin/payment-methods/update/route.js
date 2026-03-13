import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const decoded = verifyAdminToken(token);

    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Admin only" }, { status: 401 });
    }

    const { bKashNumbers, nagadNumbers } = await req.json();

    // CHECKING ARRAY VALIDITY
    if (
      !Array.isArray(bKashNumbers) ||
      !Array.isArray(nagadNumbers) ||
      (bKashNumbers.length === 0 && nagadNumbers.length === 0)
    ) {
      return NextResponse.json(
        { error: "At least one payment method required" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const collection = db.collection("paymentMethods");

    await collection.updateOne(
      {},
      {
        $set: {
          bKash: bKashNumbers,
          nagad: nagadNumbers,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true, message: "Saved successfully" });

  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
