import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth";
import { approveDepositById } from "@/lib/deposit";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const admin = verifyAdminToken(token);
    if (!admin)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { depositId } = await req.json();
    if (!depositId)
      return NextResponse.json({ error: "Missing depositId" }, { status: 400 });

    const { db } = await getDB();
    const result = await approveDepositById({ db, depositId });

    if (!result.ok) {
      return NextResponse.json({ error: result.message }, { status: result.status || 400 });
    }

    return NextResponse.json({
      ok: true,
      autoPurchase: !!result.autoPurchase,
      message: result.alreadyApproved
        ? "Deposit already approved"
        : result.autoPurchase
        ? "Deposit approved and package auto-purchased!"
        : "Deposit Approved",
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
