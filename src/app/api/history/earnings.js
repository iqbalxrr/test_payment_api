
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();

  const token = req.headers.authorization?.split(" ")[1];
  const user = await verifyToken(token);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { db } = await getDB();

  const tasks = await db.collection("tasks").find({ userId: user._id }).toArray();
  const referrals = await db.collection("referralRewards").find({ userId: user._id }).toArray();
  const checkins = await db.collection("checkins").find({ userId: user._id }).toArray();

  const earnings = [
    ...tasks.map(t => ({ ...t, type: "Task Reward" })),
    ...referrals.map(r => ({ ...r, type: "Referral Income" })),
    ...checkins.map(c => ({ ...c, type: "Daily Bonus" })),
  ];

  earnings.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.status(200).json({ ok: true, earnings });
}
