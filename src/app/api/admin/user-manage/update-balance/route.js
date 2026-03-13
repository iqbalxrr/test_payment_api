import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const decoded = verifyAdminToken(token);

    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Admin only" }, { status: 401 });
    }
    const { userId, amount, type } = await req.json();

    if (!userId || !amount || (type !== "add" && type !== "deduct")) {
      return NextResponse.json(
        { error: "Missing required fields (userId, amount, type)" },
        { status: 400 }
      );
    }



    // Ensure amount is a positive number
    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount provided" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const usersCollection = db.collection("users");
     const otherHistory = db.collection("otherHistory");

    let updateValue;
    let message;

    if (type === "add") {
      updateValue = numericAmount;
      message = "Balance added successfully.";
    } else {
      updateValue = -numericAmount; // Deduct means negative value
      message = "Balance deducted successfully.";
    }

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(userId) },
      { $inc: { balance: updateValue } } // $inc operator increments/decrements the field
    );
   
    await otherHistory.insertOne({
      userId: new ObjectId(userId),
      admin_adjustment: updateValue,
      createdAt: new Date(),
    });

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, message });
  } catch (err) {
    console.error("Error updating balance:", err);
    // Handle specific MongoDB ObjectId error if needed
    if (err.message.includes("ObjectId")) {
      return NextResponse.json(
        { error: "Invalid User ID format" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Server error during balance update" },
      { status: 500 }
    );
  }
}
