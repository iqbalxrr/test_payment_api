
// File: /api/admin/package/list/route.js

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
    
    // Fetch all packages, sort by creation date (newest first)
    const packages = await db.collection("packages")
      .find({})
      .sort({ createdAt: -1 }) 
      .toArray();

    return NextResponse.json({ ok: true, packages });

  } catch (err) {
    console.error("Fetch Package List Error:", err);
    return NextResponse.json({ error: "Failed to fetch packages: " + err.message }, { status: 500 });
  }
}