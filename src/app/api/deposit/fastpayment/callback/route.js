import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import getDB from "@/lib/mongodb";
import { approveDepositById } from "@/lib/deposit";
import { verifyFastPaymentTransaction } from "@/lib/fastPayment";

function resolveBaseUrl(req) {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL.replace(/\/+$/, "");
  }

  try {
    return new URL(req.url).origin;
  } catch {
    return "http://localhost:3000";
  }
}

function redirectToDeposit(req, paymentStatus, message) {
  const redirectUrl = new URL("/deposit", resolveBaseUrl(req));
  redirectUrl.searchParams.set("paymentStatus", paymentStatus);
  if (message) {
    redirectUrl.searchParams.set("message", message);
  }
  return NextResponse.redirect(redirectUrl);
}

function pickSearchParam(searchParams, keys) {
  for (const key of keys) {
    const value = searchParams.get(key);
    if (value) return value;
  }
  return null;
}

export async function GET(req) {
  try {
    const mode = String(req.nextUrl.searchParams.get("mode") || "success")
      .trim()
      .toLowerCase();
    const depositIdRaw = req.nextUrl.searchParams.get("depositId");

    if (!depositIdRaw) {
      return redirectToDeposit(req, "failed", "Deposit reference not found");
    }

    let depositId;
    try {
      depositId = new ObjectId(depositIdRaw);
    } catch {
      return redirectToDeposit(req, "failed", "Invalid deposit reference");
    }

    const { db } = await getDB();
    const deposits = db.collection("deposits");

    const deposit = await deposits.findOne({ _id: depositId });
    if (!deposit) {
      return redirectToDeposit(req, "failed", "Deposit request not found");
    }

    if (deposit.status === "approved") {
      return redirectToDeposit(req, "success", "Payment already verified");
    }

    if (mode === "cancel") {
      if (deposit.status === "pending") {
        await deposits.updateOne(
          { _id: depositId, status: "pending" },
          {
            $set: {
              status: "rejected",
              rejectedAt: new Date(),
              failureReason: "Payment cancelled by customer",
              gatewayCancelPayload: Object.fromEntries(req.nextUrl.searchParams.entries()),
            },
          }
        );
      }
      return redirectToDeposit(req, "cancelled", "Payment cancelled");
    }

    const transactionIdFromQuery = pickSearchParam(req.nextUrl.searchParams, [
      "transaction_id",
      "transactionId",
      "trxId",
      "payment_id",
      "invoice_id",
    ]);

    const transactionId =
      transactionIdFromQuery ||
      deposit.gatewayTransactionId ||
      deposit.trxId ||
      null;

    if (!transactionId) {
      return redirectToDeposit(req, "failed", "Gateway transaction id not found");
    }

    let verification;
    try {
      verification = await verifyFastPaymentTransaction(transactionId);
    } catch (verifyErr) {
      const message =
        verifyErr?.response?.data?.message ||
        verifyErr?.response?.data?.error ||
        verifyErr?.message ||
        "Payment verification failed";

      await deposits.updateOne(
        { _id: depositId },
        {
          $set: {
            verificationError: String(message),
            gatewayVerifyErrorResponse: verifyErr?.response?.data || null,
            gatewayVerifyAt: new Date(),
          },
        }
      );

      return redirectToDeposit(req, "failed", String(message));
    }

    if (!verification.isPaid) {
      const failureMessage = verification.message || "Payment is not successful";

      await deposits.updateOne(
        { _id: depositId },
        {
          $set: {
            status: "rejected",
            rejectedAt: new Date(),
            failureReason: String(failureMessage),
            trxId: verification.transactionId || transactionId,
            gatewayTransactionId: verification.transactionId || transactionId,
            gatewayVerifyResponse: verification.raw || null,
            gatewayVerifyAt: new Date(),
          },
        }
      );

      return redirectToDeposit(req, "failed", String(failureMessage));
    }

    const paidAmount = Number(verification.amount);
    const expectedAmount = Number(deposit.amount || 0);
    const hasAmountMismatch =
      Number.isFinite(paidAmount) &&
      Number.isFinite(expectedAmount) &&
      Math.abs(paidAmount - expectedAmount) > 0.01;

    if (hasAmountMismatch) {
      await deposits.updateOne(
        { _id: depositId },
        {
          $set: {
            status: "rejected",
            rejectedAt: new Date(),
            failureReason: "Amount mismatch in gateway verification",
            trxId: verification.transactionId || transactionId,
            gatewayTransactionId: verification.transactionId || transactionId,
            gatewayVerifyResponse: verification.raw || null,
            gatewayVerifyAt: new Date(),
          },
        }
      );

      return redirectToDeposit(req, "failed", "Amount mismatch");
    }

    await deposits.updateOne(
      { _id: depositId },
      {
        $set: {
          trxId: verification.transactionId || transactionId,
          gatewayTransactionId: verification.transactionId || transactionId,
          gatewayVerifyResponse: verification.raw || null,
          gatewayVerifyAt: new Date(),
        },
      }
    );

    const approveResult = await approveDepositById({ db, depositId });
    if (!approveResult.ok) {
      return redirectToDeposit(req, "failed", approveResult.message || "Deposit approval failed");
    }

    const successMessage = approveResult.alreadyApproved
      ? "Payment already verified"
      : approveResult.autoPurchase
      ? "Payment successful and package auto-purchased"
      : "Payment successful and balance updated";

    return redirectToDeposit(req, "success", successMessage);
  } catch (error) {
    console.error("Fast Payment Callback Error:", error);
    return redirectToDeposit(req, "failed", "Internal server error");
  }
}
