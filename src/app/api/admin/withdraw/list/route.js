
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";

export async function GET() {
  try {
    const { db } = await getDB();

    const list = await db
      .collection("withdraws")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ ok: true, list });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
