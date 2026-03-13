
// File: /api/admin/package/addpackage/route.js

import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { revalidatePath } from "next/cache";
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

    // Ensure all numeric values are stored as numbers if they come as strings
    const amount = parseFloat(data.amount) || 0;
    const dailyIncome = parseFloat(data.dailyIncome) || 0;
    const validDays = parseInt(data.validDays) || 0;
    const totalIncome = parseFloat(data.totalIncome) || 0;


    await db.collection("packages").insertOne({
      name: data.name,
      amount: amount,
      dailyIncome: dailyIncome,
      validDays: validDays,
      totalIncome: totalIncome,
      returnRate: data.returnRate || "",
      image: data.image || "",
      createdAt: new Date(),
    });

    revalidatePath("/packages");
    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error("Add Package Error:", err);
    return NextResponse.json({ error: "Failed to add package: " + err.message }, { status: 500 });
  }
}