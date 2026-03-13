import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import getDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import {
  createFastPaymentRequest,
  getFastPaymentMissingConfig,
} from "@/lib/fastPayment";

const MIN_DEPOSIT_AMOUNT = 10;
const MAX_DEPOSIT_AMOUNT = 200000;

function resolveBaseUrl(req) {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL.replace(/\/+$/, "");
  }

  try {
    return new URL(req.url).origin;
  } catch {
    return "";
  }
}

function safeEmail(user, userId) {
  const email = String(user?.email || "").trim();
  if (email.includes("@")) return email;

  const mobile = String(user?.mobile || userId || "customer")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();

  return `${mobile || "customer"}@amd.local`;
}

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await req.json();
    const { packageId } = body || {};
    let requestedAmount = Number(body?.amount);

    if (!Number.isFinite(requestedAmount)) {
      requestedAmount = 0;
    }

    const missingGatewayConfig = getFastPaymentMissingConfig();
    if (missingGatewayConfig.length > 0) {
      return NextResponse.json(
        {
          error: `Payment gateway not configured: ${missingGatewayConfig.join(", ")}`,
        },
        { status: 503 }
      );
    }

    const baseUrl = resolveBaseUrl(req);
    if (!baseUrl) {
      return NextResponse.json(
        { error: "Base URL is not configured. Set NEXT_PUBLIC_BASE_URL." },
        { status: 503 }
      );
    }

    const { db } = await getDB();
    const users = db.collection("users");
    const packages = db.collection("packages");
    const deposits = db.collection("deposits");

    let userId;
    try {
      userId = new ObjectId(decoded.userId);
    } catch {
      return NextResponse.json({ error: "Invalid token payload" }, { status: 401 });
    }
    const user = await users.findOne({ _id: userId });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let normalizedPackageId = null;
    let amount = requestedAmount;

    if (packageId) {
      try {
        normalizedPackageId = new ObjectId(packageId);
      } catch {
        return NextResponse.json({ error: "Invalid packageId" }, { status: 400 });
      }

      const pkg = await packages.findOne({ _id: normalizedPackageId });
      if (!pkg) {
        return NextResponse.json({ error: "Package not found" }, { status: 404 });
      }

      amount = Number(pkg.amount || 0);
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Amount is required" }, { status: 400 });
    }

    if (amount < MIN_DEPOSIT_AMOUNT || amount > MAX_DEPOSIT_AMOUNT) {
      return NextResponse.json(
        { error: `Amount must be between ${MIN_DEPOSIT_AMOUNT} and ${MAX_DEPOSIT_AMOUNT}` },
        { status: 400 }
      );
    }

    const insertResult = await deposits.insertOne({
      userId,
      mobile: user.mobile || null,
      amount,
      method: "FastPayment",
      gateway: "fastpayment",
      packageId: normalizedPackageId || null,
      status: "pending",
      createdAt: new Date(),
    });

    const depositId = insertResult.insertedId.toString();
    const successUrl = `${baseUrl}/api/deposit/fastpayment/callback?mode=success&depositId=${depositId}`;
    const cancelUrl = `${baseUrl}/api/deposit/fastpayment/callback?mode=cancel&depositId=${depositId}`;

    try {
      const gatewayResponse = await createFastPaymentRequest({
        customerName: user?.name || user?.fullName || user?.mobile || "Customer",
        customerEmail: safeEmail(user, decoded.userId),
        customerPhone: String(user?.mobile || user?.phone || "00000000000"),
        amount,
        successUrl,
        cancelUrl,
      });

      if (!gatewayResponse.paymentUrl) {
        const gatewayMsg =
          gatewayResponse.raw?.message ||
          gatewayResponse.raw?.error ||
          "Gateway did not return a payment URL";
        console.error("[Deposit] Gateway no paymentUrl. Raw:", JSON.stringify(gatewayResponse.raw));

        await deposits.updateOne(
          { _id: insertResult.insertedId },
          {
            $set: {
              status: "rejected",
              rejectedAt: new Date(),
              failureReason: String(gatewayMsg),
              gatewayCreateResponse: gatewayResponse.raw || null,
            },
          }
        );

        return NextResponse.json(
          { error: "Could not initialize payment request", gatewayMessage: gatewayMsg },
          { status: 502 }
        );
      }

      await deposits.updateOne(
        { _id: insertResult.insertedId },
        {
          $set: {
            trxId: gatewayResponse.transactionId || null,
            gatewayTransactionId: gatewayResponse.transactionId || null,
            gatewayCreateResponse: gatewayResponse.raw || null,
          },
        }
      );

      return NextResponse.json({
        ok: true,
        depositId,
        transactionId: gatewayResponse.transactionId,
        paymentUrl: gatewayResponse.paymentUrl,
      });
    } catch (gatewayError) {
      const gatewayMessage =
        gatewayError?.response?.data?.message ||
        gatewayError?.response?.data?.error ||
        gatewayError?.message ||
        "Gateway request failed";

      await deposits.updateOne(
        { _id: insertResult.insertedId },
        {
          $set: {
            status: "rejected",
            rejectedAt: new Date(),
            failureReason: String(gatewayMessage),
            gatewayCreateResponse: gatewayError?.response?.data || null,
          },
        }
      );

      return NextResponse.json(
        { error: `Payment gateway error: ${gatewayMessage}` },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error("Deposit Request Error:", err);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
