import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { ObjectId } from "mongodb";

function maskMobile(m) {
  if (!m) return "";
  return m.slice(0,3) + "*****" + m.slice(-3);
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

    const userData = await users.findOne(
      { _id: userId },
      { projection: { referCode: 1, level1Income: 1, level2Income: 1, level3Income: 1 } }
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

    level1 = level1.map(u => ({ ...u, mobile: maskMobile(u.mobile) }));
    level2 = level2.map(u => ({ ...u, mobile: maskMobile(u.mobile) }));
    level3 = level3.map(u => ({ ...u, mobile: maskMobile(u.mobile) }));

    // GET HISTORY
    const levelHistory = await history.find({ referrerId: userId }).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      ok: true,
      referCode: userData.referCode,
      team: {
        level1, level2, level3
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
