
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";

export async function GET() {
  try {
    const { db } = await getDB();
    const paymentMethods = db.collection("paymentMethods");

    const data = await paymentMethods.findOne({}, { projection: { _id: 0 } });

    console.log("Payment Methods Retrieved:", data);

    return NextResponse.json({
      ok: true,
      data,
    });

  } catch (err) {
    console.error("Get Payment Methods Error:", err.message);
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
