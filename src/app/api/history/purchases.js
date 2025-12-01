
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();

  const token = req.headers.authorization?.split(" ")[1];
  const user = await verifyToken(token);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { db } = await getDB();

  const recharges = await db.collection("recharges").find({ userId: user._id }).toArray();
  const orders = await db.collection("orders").find({ userId: user._id }).toArray();

  // Combine and sort by date
  const history = [...recharges.map(r => ({ ...r, type: "Recharge" })), 
                   ...orders.map(o => ({ ...o, type: "Package" }))];
  history.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.status(200).json({ ok: true, history });
}
