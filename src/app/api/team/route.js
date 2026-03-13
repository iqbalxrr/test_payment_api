import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    const userId = new ObjectId(decoded.userId);

    const { db } = await getDB();
    const users = db.collection("users");
    const history = db.collection("referralHistory");

    // Calculate Start of Today in Bangladesh Time (UTC+6)
    const nowMs = Date.now();
    const bdOffsetMs = 6 * 60 * 60 * 1000; // 6 hours in ms
    const oneDayMs = 24 * 60 * 60 * 1000;
    
    // Logic: (CurrentUTC + Offset) -> Floor to Day -> Subtract Offset -> Return to UTC
    const startOfTodayMs = Math.floor((nowMs + bdOffsetMs) / oneDayMs) * oneDayMs - bdOffsetMs;
    const startOfToday = new Date(startOfTodayMs);

    const [
      level1,
      level2,
      level3,
      level4,
      level5,
      userData,
      depositedUsersCount,
      todayIncomeResults,
      levelHistory,
    ] = await Promise.all([
      users
        .find({ referBy: userId })
        .project({ mobile: 1, createdAt: 1, depositCount: 1 })
        .toArray(),
      users
        .find({ referBy2: userId })
        .project({ mobile: 1, createdAt: 1, depositCount: 1 })
        .toArray(),
      users
        .find({ referBy3: userId })
        .project({ mobile: 1, createdAt: 1, depositCount: 1 })
        .toArray(),
      users
        .find({ referBy4: userId })
        .project({ mobile: 1, createdAt: 1, depositCount: 1 })
        .toArray(),
      users
        .find({ referBy5: userId })
        .project({ mobile: 1, createdAt: 1, depositCount: 1 })
        .toArray(),
      users.findOne(
        { _id: userId },
        {
          projection: {
            referCode: 1,
            level1Income: 1,
            level2Income: 1,
            level3Income: 1,
            level4Income: 1,
            level5Income: 1,
          },
        }
      ),
      // history.aggregate(...) REMOVED - We now calculate this from users data
      Promise.resolve([]), 
      history
        .aggregate([
          { $match: { referrerId: userId, createdAt: { $gte: startOfToday } } },
          {
            $group: {
              _id: "$level",
              todayIncome: { $sum: "$commissionEarned" },
            },
          },
        ])
        .toArray(),
      history
        .aggregate([
            { $match: { referrerId: userId } },
            { $sort: { createdAt: -1 } },
            {
              $lookup: {
                from: "users",
                localField: "depositorId",
                foreignField: "_id",
                as: "depositorUser"
              }
            },
            { $unwind: { path: "$depositorUser", preserveNullAndEmptyArrays: true } }, 
            {
              $project: {
                level: 1,
                depositAmount: 1,
                commissionEarned: 1,
                createdAt: 1,
                mobile: { $ifNull: ["$depositorUser.mobile", "Unknown"] }
              }
            }
          ])
        .toArray(),
    ]);

    // ডিপোজিট ডাটা ফরম্যাটিং (Revised Logic)
    const depositedCounts = {
      level1: level1.filter(u => u.depositCount > 0).length,
      level2: level2.filter(u => u.depositCount > 0).length,
      level3: level3.filter(u => u.depositCount > 0).length,
      level4: level4.filter(u => u.depositCount > 0).length,
      level5: level5.filter(u => u.depositCount > 0).length,
    };

    // আজকের ইনকাম ডাটা ফরম্যাটিং
    const todayIncome = {
      level1: todayIncomeResults.find((r) => r._id === 1)?.todayIncome || 0,
      level2: todayIncomeResults.find((r) => r._id === 2)?.todayIncome || 0,
      level3: todayIncomeResults.find((r) => r._id === 3)?.todayIncome || 0,
      level4: todayIncomeResults.find((r) => r._id === 4)?.todayIncome || 0,
      level5: todayIncomeResults.find((r) => r._id === 5)?.todayIncome || 0,
    };

    const totalTodayIncome =
      todayIncome.level1 + todayIncome.level2 + todayIncome.level3 + todayIncome.level4 + todayIncome.level5;

    return NextResponse.json(
      {
        ok: true,
        referCode: userData?.referCode,
        referLink: `${process.env.NEXT_PUBLIC_APP_URL}/signup?refCode=${userData?.referCode}`,
        counts: {
          level1: level1.length,
          level2: level2.length,
          level3: level3.length,
          level4: level4.length,
          level5: level5.length,
          deposited: depositedCounts,
        },
        income: {
          level1Income: userData?.level1Income || 0,
          level2Income: userData?.level2Income || 0,
          level3Income: userData?.level3Income || 0,
          level4Income: userData?.level4Income || 0,
          level5Income: userData?.level5Income || 0,
          today: todayIncome,
          totalToday: totalTodayIncome,
        },
        history: levelHistory.map((h) => ({
          level: h.level,
          mobile: h.mobile || "Unknown",
          deposit: h.depositAmount,
          commission: h.commissionEarned,
          time: h.createdAt,
        })),
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (e) {
    console.error("API Error:", e.message);
    return NextResponse.json(
      { error: "Server Error", msg: e.message },
      { status: 500 }
    );
  }
}
