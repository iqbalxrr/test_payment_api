import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized: No admin token" },
        { status: 401 }
      );
    }

    const admin = verifyAdminToken(token);
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid admin token" },
        { status: 403 }
      );
    }

    const { depositId } = await req.json();

    if (!depositId) {
      return NextResponse.json(
        { error: "depositId missing" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const deposits = db.collection("deposits");



    const deposit = await deposits.findOne({
      _id: new ObjectId(depositId),
    });

    if (!deposit) {
      return NextResponse.json(
        { error: "Deposit not found" },
        { status: 404 }
      );
    }

    if (deposit.status !== "pending") {
      return NextResponse.json(
        { error: "Deposit already processed" },
        { status: 400 }
      );
    }

    await deposits.updateOne(
      { _id: new ObjectId(depositId) },
      {
        $set: {
          status: "rejected",
          rejectedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      ok: true,
      message: "Deposit Rejected Successfully",
    });

  } catch (err) {
    console.error("Reject Deposit Error:", err.message);
    return NextResponse.json(
      {
        error: "Server Error",
        details: err.message,
      },
      { status: 500 }
    );
  }
}
