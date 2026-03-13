
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";

export async function GET() {
  try {
    const { db } = await getDB();

    const notice = await db
      .collection("siteSettings")
      .findOne({ key: "global_notice", active: true });

    return NextResponse.json({
      ok: true,
      text: notice?.text || "",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
