
// File: /api/admin/package/delete/route.js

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
        return NextResponse.json({ error: "Package ID is required for deletion." }, { status: 400 });
    }
    
    const { db } = await getDB();

    const result = await db.collection("packages").deleteOne({ _id: new ObjectId(data.id) });

    if (result.deletedCount === 0) {
        return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }

    revalidatePath("/packages");
    return NextResponse.json({ ok: true, message: "Package deleted successfully" });

  } catch (err) {
    console.error("Delete Package Error:", err);
    return NextResponse.json({ error: "Failed to delete package: " + err.message }, { status: 500 });
  }
}