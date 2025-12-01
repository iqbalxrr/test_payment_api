
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();

  const token = req.headers.authorization?.split(" ")[1];
  const user = await verifyToken(token);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { db } = await getDB();
  const withdraws = await db.collection("withdraws")
    .find({ userId: user._id })
    .sort({ createdAt: -1 })
    .toArray();

  res.status(200).json({ ok: true, withdraws });
}
