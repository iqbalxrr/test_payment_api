import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { amount, trxId, method, packageId } = await req.json();

    const cleanTrxId = trxId?.toString().trim().toUpperCase();
    if (!cleanTrxId || cleanTrxId.length < 8) {
       return NextResponse.json({ error: "সঠিক ট্রানজেকশন আইডি দিন" }, { status: 400 });
    }

      const { db } = await getDB();
      const users = db.collection("users");
      const user = await users.findOne({ _id: new ObjectId(decoded.userId) });
    const deposits = db.collection("deposits");
  
    // ১. আমরা আগেই একটি নতুন আইডি জেনারেট করব
    const generatedId = new ObjectId();

    // ২. findOneAndUpdate অপারেশন
    const result = await deposits.findOneAndUpdate(
      { trxId: cleanTrxId }, // এই আইডি দিয়ে খুঁজবে
      {
        $setOnInsert: { 
          _id: generatedId, // 🔥 আমরা ম্যানুয়ালি আমাদের আইডিটি বসিয়ে দিচ্ছি
          userId: new ObjectId(decoded.userId),
          mobile: user.mobile,
          amount: Number(amount),
          trxId: cleanTrxId,
          method,
          packageId: packageId || null,
          status: "pending",
          createdAt: new Date(),
        }
      },
      { 
        upsert: true, 
        returnDocument: "after", 
        includeResultMetadata: false 
      }
    );


    const returnedDoc = result.value || result;

    if (!returnedDoc._id.equals(generatedId)) {
         return NextResponse.json({ error: "এই ট্রানজেকশন আইডিটি ইতিমধ্যে ব্যবহার করা হয়েছে!" }, { status: 400 });
    }

    // ৫. সাকসেস রেসপন্স
    return NextResponse.json({
      ok: true,
      message: "আপনার আবেদনটি সফলভাবে জমা হয়েছে।",
    });

  } catch (err) {
    console.error("Deposit Error:", err);
    // ইনডেক্স এরর ধরলে (Extra Safety)
    if (err.code === 11000) { 
      return NextResponse.json({ error: "ডুপ্লিকেট ট্রানজেকশন আইডি!" }, { status: 400 });
    }
    return NextResponse.json({ error: "সার্ভার এরর" }, { status: 500 });
  }
}