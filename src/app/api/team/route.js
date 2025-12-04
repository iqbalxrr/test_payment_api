import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

function maskMobile(mobile) {
  if (!mobile) return "";
  return mobile.slice(0, 3) + "******" + mobile.slice(-3);
}

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    const userId = new ObjectId(decoded.userId);

    const { db } = await getDB();
    const users = db.collection("users");

    // Fetch user for referCode
    const userData = await users.findOne(
      { _id: userId },
      {
        projection: {
          referCode: 1,
          level1Income: 1,
          level2Income: 1,
          level3Income: 1,
        },
      }
    );

    if (!userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // BASE URL
    const baseURL =
      process.env.NEXT_PUBLIC_BASE_URL || "https://yourdomain.com";

    const referralLink = `${baseURL}/ref/${userData.referCode}`;

    // --- LEVEL 1 ---
    let level1 = await users
      .find({ referBy: userId })
      .project({ mobile: 1, createdAt: 1 })
      .toArray();

    level1 = level1.map((u) => ({
      ...u,
      mobile: maskMobile(u.mobile),
    }));

    // --- LEVEL 2 ---
    let level2 = await users
      .find({ referBy2: userId })
      .project({ mobile: 1, createdAt: 1 })
      .toArray();

    level2 = level2.map((u) => ({
      ...u,
      mobile: maskMobile(u.mobile),
    }));

    // --- LEVEL 3 ---
    let level3 = await users
      .find({ referBy3: userId })
      .project({ mobile: 1, createdAt: 1 })
      .toArray();

    level3 = level3.map((u) => ({
      ...u,
      mobile: maskMobile(u.mobile),
    }));

    return NextResponse.json({
      ok: true,
      referCode: userData.referCode,
      referralLink,
      team: {
        level1,
        level2,
        level3,
      },
      counts: {
        level1: level1.length,
        level2: level2.length,
        level3: level3.length,
      },
      income: {
        level1Income: userData.level1Income || 0,
        level2Income: userData.level2Income || 0,
        level3Income: userData.level3Income || 0,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
