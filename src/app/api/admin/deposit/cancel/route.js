import { verifyAdminToken } from "@/lib/auth";
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyAdminToken(token);
    const { depositId } = await req.json();

    const { db } = await getDB();
    await db.collection("deposits").updateOne(
      { _id: new ObjectId(depositId) },
      { $set: { status: "rejected", rejectedAt: new Date() } }
    );

    return NextResponse.json({ ok: true, message: "Deposit Rejected" });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
