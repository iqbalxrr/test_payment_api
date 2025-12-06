import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "@/lib/auth";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.redirect(new URL("/signin", req.url));

    const decoded = verifyToken(token);
    if (!decoded)
      return NextResponse.redirect(new URL("/signin", req.url));

    const { db } = await getDB();

    // Fetch user active orders
    const orders = await db
      .collection("orders")
      .find({
        userId: new ObjectId(decoded.userId),
        status: "active",
      })
      .toArray();

    // Fetch package details for each order
    const packageIds = orders.map((o) => new ObjectId(o.packageId));

    const packages = await db
      .collection("packages")
      .find({ _id: { $in: packageIds } })
      .toArray();

    const finalOrders = orders.map((o) => ({
      ...o,
      package: packages.find((p) => p._id.toString() === o.packageId.toString()) || null,
    }));

    return NextResponse.json({ ok: true, orders: finalOrders });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
