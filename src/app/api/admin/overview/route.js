
import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyAdminToken } from "@/lib/auth"; // আপনার প্রদত্ত লাইব্রেরি

// ড্যাশবোর্ডের ওভারভিউ ডেটা ফেচ করার জন্য
export async function GET(req) {
  try {
    // ১. অ্যাডমিন অথেনটিকেশন চেক
    const token = req.cookies.get("adminToken")?.value;
    const decoded = verifyAdminToken(token);

    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Admin only" }, { status: 401 });
    }

    const { db } = await getDB();
    const usersCollection = db.collection("users"); // ধরে নেওয়া হলো ইউজার কালেকশনের নাম 'users'

    // ২. মোট ব্যবহারকারী (Total Users)
    const totalUsers = await usersCollection.countDocuments();

    // ৩. মোট ব্যালেন্স, ডিপোজিট এবং উইথড্রল ক্যালকুলেট করার জন্য Aggregation Pipeline
    const aggregationResult = await usersCollection.aggregate([
      {
        $group: {
          _id: null,
          totalBalance: { $sum: "$balance" }, // মোট ব্যালেন্স
          totalDeposit: { $sum: "$depositTotal" }, // মোট ডিপোজিট (আপনার ডেটা স্ট্রাকচার অনুযায়ী)
          totalWithdraw: { $sum: "$totalWithdraw" }, // মোট উইথড্রল (আপনার ডেটা স্ট্রাকচার অনুযায়ী)
          
          // এখানে দৈনিক বা মাসিকভাবে ডেটা সংগ্রহের জন্য আরও $group স্টেজ যোগ করা যেতে পারে
        },
      },
      {
        $project: {
          _id: 0,
          totalBalance: 1,
          totalDeposit: 1,
          totalWithdraw: 1,
        },
      },
    ]).toArray();

    const stats = aggregationResult.length > 0 ? aggregationResult[0] : { totalBalance: 0, totalDeposit: 0, totalWithdraw: 0 };


    // ৪. দৈনিক রেজিস্ট্রেশন ডেটা (Daily Registration Data for Chart)
    const dailyRegistrations = await usersCollection.aggregate([
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, // তারিখ অনুযায়ী গ্রুপ করা
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } } // তারিখ অনুযায়ী সাজানো
    ]).toArray();
    

    // ৫. ফ্রন্টএন্ডে ডেটা পাঠানো
    return NextResponse.json({
      ok: true,
      data: {
        totalUsers,
        totalBalance: stats.totalBalance || 0,
        totalDeposit: stats.totalDeposit || 0,
        totalWithdraw: stats.totalWithdraw || 0,
        registrationData: dailyRegistrations
      }
    });

  } catch (err) {
    console.error("Dashboard Overview Error:", err);
    return NextResponse.json({ error: "Failed to fetch dashboard data: " + err.message }, { status: 500 });
  }
}