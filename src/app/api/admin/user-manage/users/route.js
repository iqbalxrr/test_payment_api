import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const decoded = verifyAdminToken(token);

    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Admin only" }, { status: 401 });
    }
    const { db } = await getDB();
    const usersCollection = db.collection("users");

    // Fetch all user data, excluding sensitive information like password
    const users = await usersCollection
      .find({})
      .project({ password: 0 }) // Exclude password from results
      .sort({ createdAt: -1 })
      .toArray();

    // Calculate total users and total balance (optional, for admin stats)
    const totalUsers = users.length;
    const totalBalance = users.reduce(
      (sum, user) => sum + (user.balance || 0),
      0
    );

    // --- AGGREGATE REFERRAL DEPOSITS ---
    const referralHistory = db.collection("referralHistory");
    const depositStats = await referralHistory.aggregate([
      {
        $group: {
          _id: { referrerId: "$referrerId", level: "$level" },
          totalDeposit: { $sum: "$depositAmount" }
        }
      }
    ]).toArray();

    // Create a map for fast lookup: userId -> { level1: amount, level2: amount... }
    const depositMap = {};
    depositStats.forEach(stat => {
      const userId = stat._id.referrerId.toString();
      const level = stat._id.level;
      const amount = stat.totalDeposit;

      if (!depositMap[userId]) depositMap[userId] = {};
      depositMap[userId][`level${level}`] = amount;
    });

    // Attach deposit stats to users
    users.forEach(user => {
      const userId = user._id.toString();
      const stats = depositMap[userId] || {};
      
      user.level1Deposit = stats.level1 || 0;
      user.level2Deposit = stats.level2 || 0;
      user.level3Deposit = stats.level3 || 0;
      user.level4Deposit = stats.level4 || 0;
      user.level5Deposit = stats.level5 || 0;
      
      user.totalTeamDeposit = (user.level1Deposit + user.level2Deposit + user.level3Deposit + user.level4Deposit + user.level5Deposit);
    });

    return NextResponse.json({
      ok: true,
      users,
      totalUsers,
      totalBalance,
    });
  } catch (err) {
    console.error("Error fetching users:", err);
    return NextResponse.json(
      { error: "Failed to fetch users data" },
      { status: 500 }
    );
  }
}
