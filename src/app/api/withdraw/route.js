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

    // ১. SmartBanking API কনফিগ চেক — এটা ছাড়া কিছুই হবে না
    const apiUrl = process.env.SMARTBANKING_BASE_URL
      ? `${process.env.SMARTBANKING_BASE_URL}/transactions`
      : null;
    const apiKey = process.env.SMARTBANKING_API_KEY;

    if (!apiKey || !apiUrl) {
      console.error("[Withdraw] SmartBanking API keys missing.");
      return NextResponse.json({ error: "পেমেন্ট গেটওয়ে কনফিগার করা নেই। অনুগ্রহ করে পরে চেষ্টা করুন।" }, { status: 503 });
    }

    const { amount, method, account, transactionId } = await req.json();
    const withdrawAmount = Number(amount);

    // ২. ইনপুট ভ্যালিডেশন
    if (!withdrawAmount || !method || !account) {
      console.error("[Withdraw 400] Missing fields:", { withdrawAmount, method, account });
      return NextResponse.json({ error: "সব তথ্য দিতে হবে" }, { status: 400 });
    }
    if (withdrawAmount < 120 || withdrawAmount > 20000) {
      console.error("[Withdraw 400] Amount out of range:", withdrawAmount);
      return NextResponse.json({ error: "Amount must be 120–20000" }, { status: 400 });
    }

    const { db } = await getDB();
    const users = db.collection("users");
    const withdraws = db.collection("withdraws");

    const user = await users.findOne({ _id: new ObjectId(decoded.userId) });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // ৩. ডিপোজিট / অ্যাডমিন প্যাকেজ চেক
    const hasAdminPackage = await db.collection("orders").countDocuments({
      userId: user._id,
      status: "active",
      isAdminActivated: true,
    });

    if ((!user.depositCount || user.depositCount === 0) && hasAdminPackage === 0) {
      console.error("[Withdraw 400] No deposit/package for user:", decoded.userId, { depositCount: user.depositCount, hasAdminPackage });
      return NextResponse.json({ error: "উত্তোলন করার জন্য প্রথমে পণ্য কেনা আবশ্যক" }, { status: 400 });
    }

    // ৪. দৈনিক লিমিট চেক (সর্বোচ্চ ৫ বার)
    const todayRelevantWithdrawCount = await withdraws.countDocuments({
      userId: user._id,
      status: { $in: ["approved", "pending"] },
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (todayRelevantWithdrawCount >= 5) {
      console.error("[Withdraw 400] Daily limit reached for user:", decoded.userId, { todayRelevantWithdrawCount });
      return NextResponse.json({ error: "দৈনিক সর্বোচ্চ ৫ বার উত্তোলন করা যাবে" }, { status: 400 });
    }

    // ৫. ব্যালেন্স কাটা (Atomic + Idempotency)
    const updateResult = await users.updateOne(
      {
        _id: user._id,
        balance: { $gte: withdrawAmount },
        ...(transactionId ? { lastTransactionId: { $ne: transactionId } } : {}),
      },
      {
        $inc: { balance: -withdrawAmount },
        ...(transactionId ? { $set: { lastTransactionId: transactionId } } : {}),
      }
    );

    if (updateResult.modifiedCount === 0) {
      const freshUser = await users.findOne({ _id: user._id }, { projection: { balance: 1, lastTransactionId: 1 } });
      const isDuplicate = transactionId && freshUser?.lastTransactionId === transactionId;
      console.error("[Withdraw 400] Update failed for user:", decoded.userId, {
        balance: freshUser?.balance,
        withdrawAmount,
        isDuplicate,
      });
      return NextResponse.json(
        { error: isDuplicate ? "রিকোয়েস্টটি ইতিমধ্যে প্রসেস হয়েছে।" : "ব্যালেন্স অপর্যাপ্ত" },
        { status: 400 }
      );
    }

    // ৬. Withdraw রেকর্ড তৈরি
    const fee = Math.ceil(withdrawAmount * 0.1);
    const finalAmount = withdrawAmount - fee;

    const withdrawResult = await withdraws.insertOne({
      userId: user._id,
      mobile: user.mobile,
      amount: withdrawAmount,
      fee,
      finalAmount,
      method,
      account,
      status: "processing",
      createdAt: new Date(),
    });

    const insertedId = withdrawResult.insertedId;

    // ৭. SmartBanking API কল
    const operatorMap = { bkash: "bkash", nagad: "nagad", rocket: "rocket" };
    const operator = operatorMap[method.toLowerCase()] || method.toLowerCase();

    let apiResponse, apiData;
    try {
      apiResponse = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-api-key": apiKey,
          "Idempotency-Key": insertedId.toString(),
        },
        body: JSON.stringify({
          operator,
          request_type: "cash_out",
          transaction_id: insertedId.toString(),
          amount: finalAmount,
          recipient: account,
          reference: insertedId.toString(),
          callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhook/smartbanking`,
        }),
      });

      apiData = await apiResponse.json();
    } catch (networkErr) {
      // নেটওয়ার্ক এরর — রিফান্ড করে বের হও
      console.error("[Withdraw] SmartBanking network error:", networkErr);
      await withdraws.updateOne({ _id: insertedId }, { $set: { status: "failed" } });
      await users.updateOne(
        { _id: user._id },
        { $inc: { balance: withdrawAmount }, $unset: { lastTransactionId: "" } }
      );
      return NextResponse.json({ error: "পেমেন্ট সার্ভারে সংযোগ ব্যর্থ হয়েছে। ব্যালেন্স ফেরত দেওয়া হয়েছে।" }, { status: 502 });
    }

    if (!apiResponse.ok) {
      // API রিজেক্ট করেছে — রিফান্ড করে বের হও
      console.error("[Withdraw 400] SmartBanking API rejected:", { status: apiResponse.status, apiData });
      await withdraws.updateOne({ _id: insertedId }, { $set: { status: "failed" } });
      await users.updateOne(
        { _id: user._id },
        { $inc: { balance: withdrawAmount }, $unset: { lastTransactionId: "" } }
      );
      return NextResponse.json(
        { error: apiData?.message || apiData?.error?.message || (typeof apiData?.error === "string" ? apiData.error : null) || "পেমেন্ট গেটওয়ে এরর। ব্যালেন্স ফেরত দেওয়া হয়েছে।" },
        { status: 400 }
      );
    }

    // ৮. সফল — SmartBanking transaction ID সেভ করো
    const sbTransactionId =
      apiData?.transaction_id || apiData?.data?.transaction_id || apiData?.id || null;

    await withdraws.updateOne(
      { _id: insertedId },
      { $set: { status: "pending", transactionId: sbTransactionId } }
    );

    return NextResponse.json({ ok: true, message: "উত্তোলনের আবেদন সফলভাবে জমা হয়েছে" });

  } catch (err) {
    console.error("Withdraw Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}