
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";

export async function GET() {
  try {
    const { db } = await getDB();
    const packages = await db.collection("packages").find().toArray();

    return NextResponse.json({ ok: true, packages });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
