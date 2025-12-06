
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    // 1. Token Check
    const token = req.cookies.get("adminToken")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized: No admin token" },
        { status: 401 }
      );
    }

    // 2. Validate Token
    const admin = verifyAdminToken(token);
    if (!admin || !admin.isAdmin) {
      return NextResponse.json(
        { error: "Invalid admin token" },
        { status: 403 }
      );
    }

    // 3. Receive Body
    const { bKash, nagad } = await req.json();

    if (!bKash || !nagad) {
      return NextResponse.json(
        { error: "Both bKash and nagad numbers required" },
        { status: 400 }
      );
    }

    // 4. DB Connect
    const { db } = await getDB();
    const paymentMethods = db.collection("paymentMethods");

    // 5. Update / Insert (upsert)
    await paymentMethods.updateOne(
      {},
      {
        $set: {
          bKash: { number: bKash },
          nagad: { number: nagad },
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      ok: true,
      message: "Payment methods updated successfully",
    });

  } catch (err) {
    console.error("Payment Method Update Error:", err.message);
    return NextResponse.json(
      {
        error: "Server Error",
        details: err.message,
      },
      { status: 500 }
    );
  }
}
