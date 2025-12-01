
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

    const data = await req.json();
    const { db } = await getDB();

    await db.collection("packages").insertOne({
      name: data.name,
      amount: data.amount,
      dailyIncome: data.dailyIncome,
      validDays: data.validDays,
      totalIncome: data.totalIncome,
      image: data.image || "",
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
