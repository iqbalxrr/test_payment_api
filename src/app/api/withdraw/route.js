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

    const { amount, method, account } = await req.json();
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

    // 🔥 Fix: Atomic Lock for Double Request Protection (10s cooldown)
    const lockTime = new Date(Date.now() - 10000); // 10 seconds ago
    const lockResult = await users.updateOne(
      { 
        _id: user._id, 
        $or: [
          { lastWithdrawTry: { $exists: false } }, 
          { lastWithdrawTry: { $lt: lockTime } }
        ]
      },
      { $set: { lastWithdrawTry: new Date() } }
    );

    if (lockResult.modifiedCount === 0) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে ১০ সেকেন্ড অপেক্ষা করুন পরবর্তী রিকোয়েস্টের জন্য।" },
        { status: 429 }
      );
    }

    // 🔥 Check for Admin Activated Packages
    const hasAdminPackage = await db.collection("orders").countDocuments({ 
        userId: user._id, 
        status: "active", 
        isAdminActivated: true 
    });

    if ((!user.depositCount || user.depositCount === 0) && hasAdminPackage === 0) {
      return NextResponse.json({ error: "উত্তোলন করার জন্য প্রথমে পণ্য কেনা আবশ্যক" }, { status: 400 });
    }

    // 🔥 নতুন সুরক্ষা: কোনো পেন্ডিং রিকোয়েস্ট আছে কি না চেক করুন
    const pendingRequest = await withdraws.findOne({ 
      userId: user._id, 
      status: "pending" 
    });

    if (pendingRequest) {
      return NextResponse.json(
        { error: "আপনার একটি রিকোয়েস্ট ইতিমধ্যে পেন্ডিং আছে। সেটি সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।" },
        { status: 400 }
      );
    }

    // 🔥 নতুন সুরক্ষা: দৈনিক লিমিট চেক (সর্বোচ্চ ৫ বার)
    // BD Time: UTC + 6
    const bdTimeMs = now.getTime() + (6 * 60 * 60 * 1000);
    const bdDate = new Date(bdTimeMs);
    bdDate.setUTCHours(0, 0, 0, 0); // Reset to 00:00:00 BD time
    const startOfTodayUTC = new Date(bdDate.getTime() - (6 * 60 * 60 * 1000));

    const todayWithdrawCount = await withdraws.countDocuments({
      userId: user._id,
      createdAt: { $gte: startOfTodayUTC }
    });

    if (todayWithdrawCount >= 5) {
      return NextResponse.json(
        { error: "দৈনিক সর্বোচ্চ ৫ বার উইথড্র করা যাবে।" },
        { status: 400 }
      );
    }

    // ৩. ব্যালেন্স কাটা (Atomic Update)
    const updateResult = await users.updateOne(
      { 
        _id: user._id, 
        balance: { $gte: withdrawAmount } 
      },
      { 
        $inc: { balance: -withdrawAmount } 
      }
    );

    if (updateResult.modifiedCount === 0) {
      return NextResponse.json(
        { error: "পর্যাপ্ত ব্যালেন্স নেই অথবা প্রসেসটি ইতিমধ্যে সম্পন্ন হয়েছে" },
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