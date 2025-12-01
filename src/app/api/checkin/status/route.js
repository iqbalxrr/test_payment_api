

import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ checked: false });

    const decoded = verifyToken(token);
    const userId = new ObjectId(decoded.userId);

    const today = new Date().toISOString().split("T")[0];
    const { db } = await getDB();

    const checkin = await db.collection("checkins").findOne({
      userId,
      date: today,
    });

    return NextResponse.json({
      checked: !!checkin,
    });

  } catch (err) {
    return NextResponse.json({ checked: false });
  }
}
