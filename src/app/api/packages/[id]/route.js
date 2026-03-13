import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(req, context) {
  try {
    const params = await context.params; // ✔️ FIX
    const id = params?.id;

    // console.log("ID Received:", id);

    if (!id) {
      return NextResponse.json({ ok: false, message: "ID not received" });
    }

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { ok: false, message: "Invalid ID format" },
        { status: 400 }
      );
    }

    const { db } = await getDB();

    const singlePackage = await db
      .collection("packages")
      .findOne({ _id: new ObjectId(id) });

    if (!singlePackage) {
      return NextResponse.json(
        { ok: false, message: "Package not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, package: singlePackage });

  } catch (err) {
    console.error("Single Package API Error:", err);
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
