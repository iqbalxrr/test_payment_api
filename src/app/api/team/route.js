import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

function maskMobile(m) {
  if (!m) return "";
  return m.slice(0, 3) + "*****" + m.slice(-3);
}

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyToken(token);
    const userId = new ObjectId(decoded.userId);

    const { db } = await getDB();
    const users = db.collection("users");
    const history = db.collection("referralHistory");

    // --- নতুন: আজকের দিনের শুরু (GMT+6 অনুযায়ী মধ্যরাত) ---
    const now = new Date();
    // UTC 00:00:00 সেট করুন, যা GMT+6 এ সকাল ৬টা বোঝায়।
    // যেহেতু আপনি বাংলাদেশে আছেন, আমরা এটি ধরে নিলাম।
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    // আপনার সার্ভার যদি ভিন্ন টাইমজোনে থাকে, তবে এই লাইনের পরিবর্তে
    // সঠিক টাইমজোন ব্যবহার করে দিনের শুরু নির্ধারণ করতে হবে।
    // সহজ করার জন্য, আপাতত UTC মধ্যরাত ব্যবহার করা হলো।
    
    // --- userData থেকে শুধুমাত্র রেফার কোড লোড করা হবে। ইনকাম আলাদাভাবে লোড করা হবে। ---
    const userData = await users.findOne(
      { _id: userId },
      { projection: { referCode: 1, dailyIncomeReset: 1 } } // দৈনিক ইনকাম রিসেটের তারিখ লোড করা হলো
    );

    // LEVEL DATA LOAD + MASKED MOBILE
    async function loadLevel(query) {
      return await users.find(query).project({
        mobile: 1,
        createdAt: 1,
      }).toArray();
    }

    let level1 = await loadLevel({ referBy: userId });
    let level2 = await loadLevel({ referBy2: userId });
    let level3 = await loadLevel({ referBy3: userId });

    // --- নতুন: মোট ডিপোজিট কাউন্ট (লেভেল অনুযায়ী) ---
    // প্রতিটি লেভেলে ডিপোজিট করেছে এমন ইউজারের সংখ্যা
    const depositedUsersCount = await history.aggregate([
      { $match: { referrerId: userId } },
      {
        $group: {
          _id: { depositorId: "$depositorId", level: "$level" },
        }
      },
      {
        $group: {
          _id: "$_id.level",
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const depositedCounts = {
      level1: depositedUsersCount.find(c => c._id === 1)?.count || 0,
      level2: depositedUsersCount.find(c => c._id === 2)?.count || 0,
      level3: depositedUsersCount.find(c => c._id === 3)?.count || 0,
    };
    // ----------------------------------------------------


    // --- নতুন: আজকের ইনকাম গণনা (history collection থেকে) ---
    const todayIncomeResults = await history.aggregate([
      { $match: { referrerId: userId, createdAt: { $gte: startOfToday } } },
      {
        $group: {
          _id: "$level",
          todayIncome: { $sum: "$commissionEarned" }
        }
      }
    ]).toArray();

    const todayIncome = {
      level1: todayIncomeResults.find(r => r._id === 1)?.todayIncome || 0,
      level2: todayIncomeResults.find(r => r._id === 2)?.todayIncome || 0,
      level3: todayIncomeResults.find(r => r._id === 3)?.todayIncome || 0,
    };
    const totalTodayIncome = todayIncome.level1 + todayIncome.level2 + todayIncome.level3;
    // --------------------------------------------------------

    // --- নতুন: মোট ইনকাম গণনা (users collection থেকে) ---
    const totalIncomeData = await users.findOne(
      { _id: userId },
      { projection: { level1Income: 1, level2Income: 1, level3Income: 1 } }
    );
    // ---------------------------------------------------


    level1 = level1.map(u => ({ ...u, mobile: maskMobile(u.mobile) }));
    level2 = level2.map(u => ({ ...u, mobile: maskMobile(u.mobile) }));
    level3 = level3.map(u => ({ ...u, mobile: maskMobile(u.mobile) }));

    // GET HISTORY
    const levelHistory = await history.find({ referrerId: userId }).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      ok: true,
      referCode: userData.referCode,
      // referLink এর জন্য, ইউজার ডাটাতে থাকা URL ব্যবহার করুন। এখানে শুধু referCode রিটার্ন করা হলো।
      team: {
        level1, level2, level3
      },
      counts: {
        level1: level1.length,
        level2: level3.length,
        level3: level3.length,
        deposited: depositedCounts, // নতুন: ডিপোজিট করা রেফারেলের সংখ্যা
      },
      income: {
        level1Income: totalIncomeData.level1Income || 0, // মোট ইনকাম
        level2Income: totalIncomeData.level2Income || 0, // মোট ইনকাম
        level3Income: totalIncomeData.level3Income || 0, // মোট ইনকাম
        today: todayIncome, // নতুন: আজকের ইনকাম (লেভেল অনুযায়ী)
        totalToday: totalTodayIncome, // নতুন: আজকের মোট ইনকাম
      },
      history: levelHistory.map(h => ({
        level: h.level,
        mobile: h.mobile,
        deposit: h.depositAmount,
        commission: h.commissionEarned,
        time: h.createdAt
      }))
    });

  } catch (e) {
    return NextResponse.json({ error: "Server Error", msg: e.message }, { status: 500 });
  }
}