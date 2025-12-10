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
