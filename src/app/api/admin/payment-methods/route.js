
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth";
export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const decoded = verifyAdminToken(token);

    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Admin only" }, { status: 401 });
    }
    const { db } = await getDB();
    const paymentMethods = db.collection("paymentMethods");

    const data = await paymentMethods.findOne({}, { projection: { _id: 0 } });

    // console.log("Payment Methods Retrieved:", data);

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
