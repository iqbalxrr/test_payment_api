import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { hashPassword, signToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const body = await req.json();
    const { mobile, password, referCode } = body;

    if (!mobile || !password) {
      return NextResponse.json(
        { error: "Mobile & password required" },
        { status: 400 }
      );
    }

    const { db } = await getDB();
    const users = db.collection("users");

    const otherHistory = db.collection("otherHistory");

    // Check if already registered
    const exists = await users.findOne({ mobile });
    if (exists) {
      return NextResponse.json(
        { error: "মোবাইল নম্বর ইতিমধ্যে নিবন্ধিত" },
        { status: 409 }
      );
    }

    // Hash password
    const hashed = await hashPassword(password);

    // ---------------------------
    //    FIXED REFERRAL LOGIC
    // ---------------------------
    let referBy = null;
    let referBy2 = null;
    let referBy3 = null;
    let referBy4 = null;
    let referBy5 = null;

    if (referCode) {
      const level1 = await users.findOne({ referCode });

      // wrong refer code
      if (!level1) {
        // ❌ Wrong referral code
        return NextResponse.json(
          { error: "রেফার কোড সঠিক নয়" },
          { status: 400 }
        );
      }

      if (level1) {
        referBy = level1._id; // Level 1

        await users.updateOne(
          { _id: level1._id },
          { $inc: { totalRefers: 1 } }
        );

        if (level1.referBy) {
          referBy2 = level1.referBy; // Level 2

          const level2 = await users.findOne({ _id: level1.referBy });
          if (level2) {
            await users.updateOne(
              { _id: level2._id },
              { $inc: { totalRefers: 1 } }
            );

            if (level2.referBy) {
              referBy3 = level2.referBy; // Level 3

              const level3 = await users.findOne({ _id: level2.referBy });
              if (level3) {
                await users.updateOne(
                  { _id: level3._id },
                  { $inc: { totalRefers: 1 } }
                );

                if (level3.referBy) {
                  referBy4 = level3.referBy; // Level 4

                  const level4 = await users.findOne({ _id: level3.referBy });
                  if (level4) {
                    await users.updateOne(
                      { _id: level4._id },
                      { $inc: { totalRefers: 1 } }
                    );

                    if (level4.referBy) {
                      referBy5 = level4.referBy; // Level 5
                      await users.updateOne(
                        { _id: level4.referBy },
                        { $inc: { totalRefers: 1 } }
                      );
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    function generateReferCode() {
      const chars = "abcdefghijklmnopqrstuvwxyz";
      let code = "";
      for (let i = 0; i < 5; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      return code;
    }

    // Generate new refer code
    const newReferCode = generateReferCode();

    // Create new user
    const newUser = {
      mobile,
      password: hashed,
      referCode: newReferCode,
      totalRefers: 0,
      referBy,
      referBy2,
      referBy3,
      referBy4,
      referBy5,
      balance: 100,
      depositCount: 0,
      depositTotal: 0,
      totalWithdraw: 0,
      earningsTotal: 0,
      level1Income: 0,
      level2Income: 0,
      level3Income: 0,
      level4Income: 0,
      level5Income: 0,
      tasksCompleted: [],
      createdAt: new Date(),
    };

    const result = await users.insertOne(newUser);

    // ADD BONUS HISTORY
    await otherHistory.insertOne({
      userId: result.insertedId,
      register_bonus: 100,
      createdAt: new Date(),
    });

    // JWT token
    const token = signToken({
      userId: result.insertedId.toString(),
      mobile,
    });

    // Set cookie
    const secure = process.env.NODE_ENV === "production";
    const res = NextResponse.json({ ok: true });

    res.cookies.set("token", token, {
      httpOnly: true,
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });

    return res;
  } catch (err) {
    console.error("SIGNUP_ERROR_DETAILS:", err); // Added for debugging
    return NextResponse.json(
      { error: "Server Error", details: err.message },
      { status: 500 }
    );
  }
}
