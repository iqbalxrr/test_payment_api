
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function GET(req) {
  try {
    // Get token
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Decode token
    const decoded = verifyToken(token);
    if (!decoded)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { db } = await getDB();
    const userId = new ObjectId(decoded.userId);

    // Fetch user's history
    const list = await db
      .collection("otherHistory")
      .find({ userId })
      .sort({ createdAt: -1 }) // latest first
      .toArray();

    return NextResponse.json({ ok: true, list });

  } catch (err) {
    // console.log("API Error: ", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
