import getDB from "./mongodb";
import { ObjectId } from "mongodb";

export const REFERRAL_LEVELS = [
  { level: 1, percent: 0.25 },
  { level: 2, percent: 0.01 },
  { level: 3, percent: 0.01 },
];

export async function distributeReferral(userId, amount) {
  const { db } = await getDB();
  const users = db.collection("users");

  // depositor
  let currentUser = await users.findOne({ _id: new ObjectId(userId) });
  let level = 1;

  while (currentUser?.referBy && level <= 3) {
    const referrer = await users.findOne({ _id: currentUser.referBy });
    if (!referrer) break;

    const reward = Math.floor(amount * REFERRAL_LEVELS[level - 1].percent);
    const levelField = `level${level}Income`;

    // Increment referrer balance and level income
    await users.updateOne(
      { _id: referrer._id },
      {
        $inc: {
          balance: reward,
          [levelField]: reward,
        },
      }
    );

    // Continue to next level
    currentUser = referrer;
    level++;
  }
}
