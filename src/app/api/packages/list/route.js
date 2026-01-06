import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";

export async function GET() {
  try {
    const { db } = await getDB();
    const packages = await db.collection("packages").find().toArray();

    return NextResponse.json(
      { ok: true, packages },
      {
        status: 200,
        headers: {
          // ৬০ সেকেন্ড ব্রাউজার ক্যাশ, ১ ঘন্টা (৩৬০০ সে.) সার্ভার ক্যাশ
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=60',
        },
      }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}