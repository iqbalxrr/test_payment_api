import getDB from "./mongodb";


export const REFERRAL_LEVELS = [
  { level: 1, percent: 0.25 },
  { level: 2, percent: 0.15 },
  { level: 3, percent: 0.10 },
];

/**
 * Distribute referral bonus up to 3 levels
 * @param {ObjectId} userId - depositor user ID
 * @param {number} amount - deposited amount
 */
export async function distributeReferral(userId, amount) {
  const { db } = await getDB();
  const users = db.collection("users");
  const referralIncome = db.collection("referralIncome");

  let currentUser = await users.findOne({ _id: userId });
  let level = 1;

  while (currentUser.referBy && level <= 3) {
    const referrer = await users.findOne({ _id: currentUser.referBy });
    if (!referrer) break;

    const reward = Math.floor(amount * REFERRAL_LEVELS[level - 1].percent);

    await users.updateOne(
      { _id: referrer._id },
      { $inc: { balance: reward } }
    );

    await referralIncome.insertOne({
      fromUser: userId,
      toUser: referrer._id,
      amount: reward,
      level,
      createdAt: new Date()
    });

    currentUser = referrer;
    level++;
  }
}
