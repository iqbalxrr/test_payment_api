
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";

export async function GET() {
  try {
    const { db } = await getDB();

    // Aggregation to join users and get mobile number
    const list = await db.collection("withdraws").aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      {
        $unwind: {
          path: "$userDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $project: {
          _id: 1,
          amount: 1,
          finalAmount: 1,
          fee: 1,
          method: 1,
          account: 1,
          status: 1,
          userId: 1,
          createdAt: 1,
          mobile: { $ifNull: ["$userDetails.mobile", "$mobile"] }
        }
      }
    ]).toArray();

    return NextResponse.json({ ok: true, list });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
