
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function POST(req) {
  try {
    // ====== CHECK TOKEN ======
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    // BODY DATA
    const { name, number, bankName } = await req.json();
    if (!name || !number || !bankName) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }

    const { db } = await getDB();
    const users = db.collection("users");

    const userId = new ObjectId(decoded.userId);

    // Check user exists
    const user = await users.findOne({ _id: userId });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });


    // ---------- Save bind card ----------
    await users.updateOne(
      { _id: userId },
      {
        $set: {
          bindCard: {
            name,
            number,
            bankName,
            updatedAt: new Date(),
          },
        },
      }
    );


    return NextResponse.json({ ok: true, saved: { name, number, bankName } });


  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
