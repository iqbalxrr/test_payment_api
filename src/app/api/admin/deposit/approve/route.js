import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { checkAndAddTaskReward } from "@/lib/tasks";
import { distributeReferral } from "@/lib/referral";
import { verifyAdminToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const admin = verifyAdminToken(token);
    if (!admin)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { depositId } = await req.json();
    if (!depositId)
      return NextResponse.json({ error: "Missing depositId" }, { status: 400 });

    // console.log("Approving deposit:", depositId);

    const { db } = await getDB();
    const deposits = db.collection("deposits");
    const users = db.collection("users");
    const packages = db.collection("packages");
    const orders = db.collection("orders");

    const deposit = await deposits.findOne({ _id: new ObjectId(depositId) });
    // console.log("Found deposit:", deposit);

    if (!deposit)
      return NextResponse.json({ error: "Deposit not found" }, { status: 404 });
    if (deposit.status !== "pending")
      return NextResponse.json({ error: "Already processed" }, { status: 400 });

    const userId = new ObjectId(deposit.userId);
    const user = await users.findOne({ _id: userId });


    // --- UPDATE BALANCE & COUNTS ---
    await users.updateOne(
      { _id: userId },
      {
        $inc: {
          balance: deposit.amount,
          depositCount: 1,
          depositTotal: deposit.amount,
        },
      }
    );

    // --- LEVEL 1 REFER COUNT ---
    if (user?.referBy && user.depositCount === 0) {
      await users.updateOne(
        { _id: new ObjectId(user.referBy) },
        { $inc: { level1DepositCount: 1 } }
      );
    }

    // --- TASK REWARDS ---
    await checkAndAddTaskReward(userId);

    // --- REFERRAL COMMISSION ---
    await distributeReferral(userId, deposit.amount);

    // --- MARK AS APPROVED ---
    await deposits.updateOne(
      { _id: new ObjectId(depositId) },
      { $set: { status: "approved", approvedAt: new Date() } }
    );

    // ############################################################
    // 🔥 Auto Package Purchase Logic (if deposit is for a package)
    // ############################################################
    if (deposit.packageId) {
      const pkg = await packages.findOne({
        _id: new ObjectId(deposit.packageId),
      });

      if (pkg) {
        const freshUser = await users.findOne({ _id: userId });

        if (freshUser.balance >= pkg.amount) {
          // Balance deduct
          await users.updateOne(
            { _id: userId },
            { $inc: { balance: -pkg.amount } }
          );

          // Create order
          await orders.insertOne({
            userId: userId,
            packageId: pkg._id,
            packageName: pkg.name,
            amount: pkg.amount,
            dailyIncome: pkg.dailyIncome,
            validDays: pkg.validDays,
            totalIncome: pkg.totalIncome,
            createdAt: new Date(),
            nextPayout: new Date(Date.now() + 86400000),
            status: "active",
          });

          return NextResponse.json({
            ok: true,
            autoPurchase: true,
            message: "Deposit approved and package auto-purchased!",
          });
        }
      }
    }

    return NextResponse.json({ ok: true, message: "Deposit Approved" });
  } catch (err) {
    // console.log("SERVER ERROR:", err.message);
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
