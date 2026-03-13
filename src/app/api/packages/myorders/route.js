import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "@/lib/auth";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { db } = await getDB();

    // ১. ইউজারের একটিভ অর্ডারগুলো খুঁজে বের করা এবং নতুন অর্ডারগুলো আগে দেখানো (sort)
    const orders = await db
      .collection("orders")
      .find({
        userId: new ObjectId(decoded.userId),
        status: "active",
      })
      .sort({ createdAt: -1 }) 
      .toArray();

    if (orders.length === 0) {
      return NextResponse.json({ ok: true, orders: [] });
    }

    // ২. প্যাকেজ আইডিগুলো সংগ্রহ করা
    const packageIds = orders.map((o) => new ObjectId(o.packageId));

    // ৩. সকল প্রয়োজনীয় প্যাকেজ ডিটেইলস একবারেই ফেচ করা
    const packages = await db
      .collection("packages")
      .find({ _id: { $in: packageIds } })
      .toArray();

    // ৪. অর্ডার এবং প্যাকেজ ডাটা কম্বাইন করা
    const finalOrders = orders.map((o) => ({
      ...o,
      package: packages.find((p) => p._id.toString() === o.packageId.toString()) || null,
    }));

    // ৫. ক্যাশিং হেডারসহ রেসপন্স পাঠানো
    return NextResponse.json(
      { ok: true, orders: finalOrders },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}