// lib/referral.js
import getDB from "./mongodb";
import { ObjectId } from "mongodb";

export const REFERRAL_LEVELS = [
  { level: 1, percent: 0.20 },
  { level: 2, percent: 0.02 },
  { level: 3, percent: 0.01 },
  { level: 4, percent: 0.01 },
  { level: 5, percent: 0.01 },
];

export async function distributeReferral(userId, amount) {
  const { db } = await getDB();
  const users = db.collection("users");
  const history = db.collection("referralHistory");

  let currentUser = await users.findOne({ _id: new ObjectId(userId) });
  let level = 1;

  while (currentUser?.referBy && level <= 5) {
    const referrer = await users.findOne({ _id: currentUser.referBy });
    if (!referrer) break;


    const reward = Math.floor(amount * REFERRAL_LEVELS[level - 1].percent);
    const levelField = `level${level}Income`;

    // Increase balance
    await users.updateOne(
      { _id: referrer._id },
      {
        $inc: {
          balance: reward,
          [levelField]: reward,
        },
      }
    );

    // SAVE LEVEL HISTORY
    await history.insertOne({
      referrerId: referrer._id,
      depositorId: new ObjectId(userId),
      level,
      depositAmount: amount,
      commissionEarned: reward,
      createdAt: new Date()
    });

    currentUser = referrer;
    level++;
  }
}
