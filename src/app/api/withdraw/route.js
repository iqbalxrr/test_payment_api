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

    const { amount, method, account, transactionId } = await req.json();
    const withdrawAmount = Number(amount);

    // ১. সময় চেক
    const now = new Date();
    const bdHour = (now.getUTCHours() + 6) % 24;
    if (bdHour < 8 || bdHour >= 20) {
      return NextResponse.json({ error: "উত্তোলন সময় সীমা শেষ (সকাল ৮টা - রাত ৮টা)" }, { status: 400 });
    }

    // ২. ইনপুট ভ্যালিডেশন
    if (!withdrawAmount || !method || !account) {
      return NextResponse.json({ error: "সব তথ্য দিতে হবে" }, { status: 400 });
    }
    if (withdrawAmount < 120 || withdrawAmount > 20000) {
      return NextResponse.json({ error: "Amount must be 120–20000" }, { status: 400 });
    }

    const { db } = await getDB();
    const users = db.collection("users");
    const withdraws = db.collection("withdraws"); 

    const user = await users.findOne({ _id: new ObjectId(decoded.userId) });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // 🔥 Check for Admin Activated Packages
    const hasAdminPackage = await db.collection("orders").countDocuments({ 
        userId: user._id, 
        status: "active", 
        isAdminActivated: true 
    });

    if ((!user.depositCount || user.depositCount === 0) && hasAdminPackage === 0) {
      return NextResponse.json({ error: "উত্তোলন করার জন্য প্রথমে পণ্য কেনা আবশ্যক" }, { status: 400 });
    }

    // 🔥 নতুন সুরক্ষা: দৈনিক লিমিট চেক (সর্বোচ্চ ৫ বার - সফল এবং পেন্ডিং উত্তোলন গণনা হবে)
    // BD Time: UTC + 6 
    const bdTimeMs = now.getTime() + (6 * 60 * 60 * 1000);
    const bdDate = new Date(bdTimeMs);
    bdDate.setUTCHours(0, 0, 0, 0); // Reset to 00:00:00 BD time
    const startOfTodayUTC = new Date(bdDate.getTime() - (6 * 60 * 60 * 1000));

    const todayRelevantWithdrawCount = await withdraws.countDocuments({
      userId: user._id,
      status: { $in: ["approved", "pending"] },
      createdAt: { $gte: startOfTodayUTC }
    });

    if (todayRelevantWithdrawCount >= 5) {
      return NextResponse.json(
        { error: "দৈনিক সর্বোচ্চ ৫ বার উত্তোলন করা যাবে" },
        { status: 400 }
      );
    }

    // ٣. ব্যালেন্স কাটা (Atomic Update with Idempotency)
    // We check if balance is sufficient AND if this transactionId was NOT already processed
    const updateResult = await users.updateOne(
      { 
        _id: user._id, 
        balance: { $gte: withdrawAmount },
        ...(transactionId ? { lastTransactionId: { $ne: transactionId } } : {})
      },
      { 
        $inc: { balance: -withdrawAmount },
        ...(transactionId ? { $set: { lastTransactionId: transactionId } } : {})
      }
    );

    if (updateResult.modifiedCount === 0) {
        // We can't easily distinguish between "Insufficient Balance" and "Duplicate Transaction" 
        // without a second query, but both mean "Don't Process".
        // Let's check balance to give better error message? No, keep it simple/safe.
        
      return NextResponse.json(
        { error: "ব্যালেন্স অপর্যাপ্ত অথবা রিকোয়েস্টটি ইতিমধ্যে প্রসেস হয়েছে।" },
        { status: 400 }
      );
    }

    // ৪. রেকর্ড সেভ করা
    const fee = Math.ceil(withdrawAmount * 0.1);
    const finalAmount = withdrawAmount - fee;

    await withdraws.insertOne({
      userId: user._id,
      mobile: user.mobile,
      amount: withdrawAmount,
      fee,
      finalAmount,
      method,
      account,
      status: "pending",
      createdAt: new Date(),
    });

    return NextResponse.json({ ok: true, message: "Withdraw request successful" });

  } catch (err) {
    console.error("Withdraw Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}