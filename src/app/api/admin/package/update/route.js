// File: /api/admin/package/update/route.js

import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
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
    if (!data.id) {
        return NextResponse.json({ error: "Package ID is required for update." }, { status: 400 });
    }

    const { db } = await getDB();

    // Ensure all numeric values are stored as numbers
    const amount = parseFloat(data.amount) || 0;
    const dailyIncome = parseFloat(data.dailyIncome) || 0;
    const validDays = parseInt(data.validDays) || 0;
    const totalIncome = parseFloat(data.totalIncome) || 0;

    const result = await db.collection("packages").updateOne(
      { _id: new ObjectId(data.id) },
      {
        $set: {
          name: data.name,
          amount: amount,
          dailyIncome: dailyIncome,
          validDays: validDays,
          totalIncome: totalIncome,
          returnRate: data.returnRate || "",
          image: data.image || "",
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
        return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    revalidatePath("/packages");
    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error("Update Package Error:", err);
    return NextResponse.json({ error: "Failed to update package: " + err.message }, { status: 500 });
  }
}