import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "@/lib/auth";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.redirect("/login");

    const decoded = verifyToken(token);
    if (!decoded)
      return NextResponse.redirect("/login");

    const { db } = await getDB();
    const orders = await db
      .collection("orders")
      .find({ userId: new ObjectId(decoded.userId), status: "active" })
      .toArray();

    return NextResponse.json({ ok: true, orders });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
