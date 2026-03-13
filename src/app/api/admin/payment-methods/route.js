import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyAdminToken(token);
    if (!decoded || decoded.role !== "admin")
      return NextResponse.json({ error: "Invalid or unauthorized token" }, { status: 401 });

    const { db } = await getDB();
    const paymentMethods = db.collection("paymentMethods");

    // Full document fetch (bKash[], nagad[])
    const data = await paymentMethods.findOne({}, { projection: { _id: 0 } });

    if (!data) {
      return NextResponse.json(
        { ok: false, error: "No payment methods found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        bKash: data.bKash || [],
        nagad: data.nagad || [],
      },
    });

  } catch (err) {
    console.error("Get Payment Error:", err);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
