import { ObjectId } from "mongodb";
import { checkAndAddTaskReward } from "@/lib/tasks";
import { distributeReferral } from "@/lib/referral";

function toObjectId(value) {
  if (!value) return null;
  if (value instanceof ObjectId) return value;
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export async function approveDepositById({ db, depositId }) {
  const normalizedDepositId = toObjectId(depositId);
  if (!normalizedDepositId) {
    return { ok: false, status: 400, message: "Invalid depositId" };
  }

  const deposits = db.collection("deposits");
  const users = db.collection("users");
  const packages = db.collection("packages");
  const orders = db.collection("orders");

  const existing = await deposits.findOne({ _id: normalizedDepositId });
  if (!existing) {
    return { ok: false, status: 404, message: "Deposit not found" };
  }

  if (existing.status === "approved") {
    return { ok: true, alreadyApproved: true, autoPurchase: false };
  }

  if (existing.status !== "pending") {
    return { ok: false, status: 400, message: "Already processed" };
  }

  const lockResult = await deposits.updateOne(
    {
      _id: normalizedDepositId,
      status: "pending",
      approvalLock: { $ne: true },
    },
    {
      $set: {
        approvalLock: true,
        approvalLockAt: new Date(),
      },
    }
  );

  if (lockResult.modifiedCount === 0) {
    const latest = await deposits.findOne({ _id: normalizedDepositId });
    if (latest?.status === "approved") {
      return { ok: true, alreadyApproved: true, autoPurchase: false };
    }
    return { ok: false, status: 409, message: "Deposit is being processed" };
  }

  try {
    const deposit = await deposits.findOne({ _id: normalizedDepositId });
    if (!deposit) {
      return { ok: false, status: 404, message: "Deposit not found" };
    }

    const userId = toObjectId(deposit.userId);
    if (!userId) {
      await deposits.updateOne(
        { _id: normalizedDepositId },
        {
          $set: { status: "rejected", approvalError: "Invalid userId" },
          $unset: { approvalLock: "", approvalLockAt: "" },
        }
      );
      return { ok: false, status: 400, message: "Invalid userId in deposit" };
    }

    const user = await users.findOne({ _id: userId });
    if (!user) {
      await deposits.updateOne(
        { _id: normalizedDepositId },
        {
          $set: { status: "rejected", approvalError: "User not found" },
          $unset: { approvalLock: "", approvalLockAt: "" },
        }
      );
      return { ok: false, status: 404, message: "User not found" };
    }

    const depositAmount = Number(deposit.amount || 0);
    if (!Number.isFinite(depositAmount) || depositAmount <= 0) {
      await deposits.updateOne(
        { _id: normalizedDepositId },
        {
          $set: { status: "rejected", approvalError: "Invalid deposit amount" },
          $unset: { approvalLock: "", approvalLockAt: "" },
        }
      );
      return { ok: false, status: 400, message: "Invalid deposit amount" };
    }

    await users.updateOne(
      { _id: userId },
      {
        $inc: {
          balance: depositAmount,
          depositCount: 1,
          depositTotal: depositAmount,
        },
      }
    );

    if (user?.referBy && Number(user.depositCount || 0) === 0) {
      const referById = toObjectId(user.referBy);
      if (referById) {
        await users.updateOne(
          { _id: referById },
          { $inc: { level1DepositCount: 1 } }
        );
      }
    }

    await checkAndAddTaskReward(userId);
    await distributeReferral(userId, depositAmount);

    await deposits.updateOne(
      { _id: normalizedDepositId },
      {
        $set: {
          status: "approved",
          approvedAt: new Date(),
        },
        $unset: {
          approvalLock: "",
          approvalLockAt: "",
          approvalError: "",
        },
      }
    );

    let autoPurchase = false;
    const packageId = toObjectId(deposit.packageId);
    if (packageId) {
      const pkg = await packages.findOne({ _id: packageId });
      if (pkg) {
        const freshUser = await users.findOne({ _id: userId });
        if (freshUser && Number(freshUser.balance || 0) >= Number(pkg.amount || 0)) {
          await users.updateOne({ _id: userId }, { $inc: { balance: -Number(pkg.amount || 0) } });

          await orders.insertOne({
            userId,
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

          autoPurchase = true;
        }
      }
    }

    return { ok: true, alreadyApproved: false, autoPurchase };
  } catch (error) {
    await deposits.updateOne(
      { _id: normalizedDepositId, approvalLock: true },
      {
        $set: { approvalError: error.message || "Unknown approval error" },
        $unset: { approvalLock: "", approvalLockAt: "" },
      }
    );
    throw error;
  }
}
