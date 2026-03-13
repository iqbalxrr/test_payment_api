import getDB from "./mongodb";
import { ObjectId } from "mongodb";

export const LEVEL_1_MILESTONES = [
  { count: 3, reward: 50 },
  { count: 10, reward: 150 },
  { count: 25, reward: 400 },
  { count: 50, reward: 1200 },
  { count: 95, reward: 3300 },
  { count: 195, reward: 8000 },
  { count: 395, reward: 40000 },
  { count: 795, reward: 142000 }
];

export async function checkAndAddTaskReward(userId) {
  /*
  const { db } = await getDB();
  const users = db.collection("users");
   const otherHistory = db.collection("otherHistory");

  // Depositor
  const user = await users.findOne({ _id: new ObjectId(userId) });
  if (!user) return;

  // Level-1 Referrer
  const referrerId = user.referBy ? new ObjectId(user.referBy) : null;
  if (!referrerId) return;

  const referrer = await users.findOne({ _id: referrerId });
  if (!referrer) return;

  // Count unique level1 depositors
  const level1Depositors = await users.countDocuments({
    referBy: referrerId,
    depositCount: { $gte: 1 }
  });

  // Loop milestones
  for (const milestone of LEVEL_1_MILESTONES) {

    // ❗ CHECK FROM ARRAY (NO more tasks collection!)
    const alreadyRewarded =
      referrer.tasksCompleted?.some(
        (t) =>
          t.type === "level1-milestone" &&
          t.milestone === milestone.count
      ) || false;

    if (level1Depositors >= milestone.count && !alreadyRewarded) {

      // 1️⃣ Add money to referrer
      await users.updateOne(
        { _id: referrerId },
        { $inc: { balance: milestone.reward } }
      );

      

      // 2️⃣ Push into tasksCompleted array
      await users.updateOne(
        { _id: referrerId },
        {
          $push: {
            tasksCompleted: {
              type: "level1-milestone",
              milestone: milestone.count,
              reward: milestone.reward,
              level1Depositors,
              createdAt: new Date()
            }
          }
        }
      );
      // 3️⃣ Add to otherHistory
      await otherHistory.insertOne({
        userId: referrer._id,
        level1_milestone_bonus: milestone.reward,
        createdAt: new Date(),
      });
    }
  }
  */
}
