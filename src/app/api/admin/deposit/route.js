

import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = verifyAdminToken(token);
    if (!admin) {
      return NextResponse.json({ error: "Invalid admin token" }, { status: 401 });
    }

    const { db } = await getDB();
    const deposits = db.collection("deposits");


    const data = await deposits
      .aggregate([
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: "$user" },

        // Sort newest first
        { $sort: { createdAt: -1 } },

        // Fields to send
        {
          $project: {
            _id: 1,
            amount: 1,
            trxId: 1,
            method: 1,
            status: 1,
            createdAt: 1,
            approvedAt: 1,
            packageId: 1,

            // User Details
            userId: "$user._id",
            mobile: { $ifNull: ["$mobile", "$user.mobile"] },
           
          },
        },
      ])
      .toArray();

    return NextResponse.json({ ok: true, deposits: data });

  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
