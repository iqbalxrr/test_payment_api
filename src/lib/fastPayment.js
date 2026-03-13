import axios from "axios";
import FormData from "form-data";

const DEFAULT_FASTPAY_BASE_URL = "https://pay.fastpayment.live/request/payment";

function readPath(input, path) {
  return path.split(".").reduce((acc, key) => {
    if (acc == null) return undefined;
    return acc[key];
  }, input);
}

function pickFirst(input, paths) {
  for (const path of paths) {
    const value = readPath(input, path);
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return value;
    }
  }
  return undefined;
}

function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function extractUrlFromString(input) {
  const text = String(input || "").trim();
  if (!text) return null;

  if (/^https?:\/\//i.test(text)) {
    return text;
  }

  const windowLocationMatch = text.match(/window\.location\s*=\s*["']\s*(https?:\/\/[^"'\s<]+)\s*["']/i);
  if (windowLocationMatch?.[1]) {
    return windowLocationMatch[1].trim();
  }

  const hrefMatch = text.match(/href\s*=\s*["']\s*(https?:\/\/[^"'\s<]+)\s*["']/i);
  if (hrefMatch?.[1]) {
    return hrefMatch[1].trim();
  }

  return null;
}

function getFastPaymentConfig() {
  return {
    appKey: process.env.FASTPAY_APP_KEY,
    secretKey: process.env.FASTPAY_SECRET_KEY,
    hostName: process.env.FASTPAY_HOST_NAME,
    baseUrl: (process.env.FASTPAY_BASE_URL || DEFAULT_FASTPAY_BASE_URL).replace(/\/+$/, ""),
  };
}

export function getFastPaymentMissingConfig() {
  const config = getFastPaymentConfig();
  const missing = [];

  if (!config.appKey) missing.push("FASTPAY_APP_KEY");
  if (!config.secretKey) missing.push("FASTPAY_SECRET_KEY");
  if (!config.hostName) missing.push("FASTPAY_HOST_NAME");

  return missing;
}

function getBaseHeaders() {
  const { appKey, secretKey, hostName } = getFastPaymentConfig();
  return {
    "app-key": appKey,
    "secret-key": secretKey,
    "host-name": hostName,
    Accept: "application/json",
  };
}

function assertConfigOrThrow() {
  const missing = getFastPaymentMissingConfig();
  if (missing.length > 0) {
    const error = new Error(`Fast Payment config missing: ${missing.join(", ")}`);
    error.code = "FASTPAY_CONFIG_MISSING";
    error.missing = missing;
    throw error;
  }
}

export async function createFastPaymentRequest({
  customerName,
  customerEmail,
  customerPhone,
  amount,
  successUrl,
  cancelUrl,
}) {
  assertConfigOrThrow();
  const { baseUrl } = getFastPaymentConfig();

  const body = new FormData();
  body.append("cus_name", String(customerName || "Customer"));
  body.append("cus_email", String(customerEmail || "customer@example.com"));
  body.append("cus_phone", String(customerPhone || "00000000000"));
  body.append("amount", String(amount));
  body.append("success_url", successUrl);
  body.append("cancel_url", cancelUrl);

  let response;
  try {
    response = await axios.request({
      method: "POST",
      maxBodyLength: Infinity,
      url: `${baseUrl}/create`,
      headers: {
        ...getBaseHeaders(),
        ...body.getHeaders(),
      },
      data: body,
    });
  } catch (axiosError) {
    const errData = axiosError?.response?.data || {};
    console.error("[FastPayment] Gateway request failed:", JSON.stringify(errData), axiosError?.message);
    throw axiosError;
  }

  const raw = response?.data ?? {};
  if (raw.status === "error" || raw.status === "failed") {
    console.error("[FastPayment] Gateway returned error:", JSON.stringify(raw));
  }

  const paymentUrlFromObject = pickFirst(raw, [
    "payment_url",
    "paymentUrl",
    "url",
    "payment_link",
    "paymentLink",
    "response.payment_url",
    "response.paymentUrl",
    "response.url",
    "data.payment_url",
    "data.paymentUrl",
    "data.url",
  ]);

  const paymentUrlFromString =
    typeof raw === "string"
      ? extractUrlFromString(raw)
      : extractUrlFromString(pickFirst(raw, ["data", "response", "html", "script"]));

  const paymentUrl = paymentUrlFromObject || paymentUrlFromString;

  const transactionId = pickFirst(raw, [
    "transaction_id",
    "transactionId",
    "response.transaction_id",
    "response.transactionId",
    "data.transaction_id",
    "data.transactionId",
  ]);

  return {
    raw,
    paymentUrl: paymentUrl ? String(paymentUrl) : null,
    transactionId: transactionId ? String(transactionId) : null,
  };
}

export async function verifyFastPaymentTransaction(transactionId) {
  assertConfigOrThrow();
  const { baseUrl } = getFastPaymentConfig();

  const body = new FormData();
  body.append("transaction_id", String(transactionId));

  const response = await axios.request({
    method: "POST",
    maxBodyLength: Infinity,
    url: `${baseUrl}/verify`,
    headers: {
      ...getBaseHeaders(),
      ...body.getHeaders(),
    },
    data: body,
  });

  const raw = response?.data || {};
  const paymentStatusRaw = pickFirst(raw, [
    "payment_status",
    "paymentStatus",
    "status",
    "response.payment_status",
    "response.paymentStatus",
    "response.status",
    "data.payment_status",
    "data.paymentStatus",
    "data.status",
  ]);

  const verifyStatusRaw = pickFirst(raw, [
    "verify_status",
    "verifyStatus",
    "response.verify_status",
    "response.verifyStatus",
    "data.verify_status",
    "data.verifyStatus",
  ]);

  const statusValue = String(paymentStatusRaw ?? verifyStatusRaw ?? "").trim().toLowerCase();
  const numericStatus = toNumber(paymentStatusRaw ?? verifyStatusRaw);

  const successfulWords = new Set([
    "success",
    "successful",
    "succeed",
    "succeeded",
    "paid",
    "completed",
    "approved",
    "verified",
    "true",
  ]);

  const isPaid =
    successfulWords.has(statusValue) ||
    numericStatus === 1 ||
    readPath(raw, "success") === true ||
    readPath(raw, "response.success") === true ||
    readPath(raw, "data.success") === true;

  const amountValue = pickFirst(raw, [
    "amount",
    "response.amount",
    "data.amount",
    "payment_amount",
    "response.payment_amount",
    "data.payment_amount",
  ]);

  const resolvedTransactionId =
    pickFirst(raw, [
      "transaction_id",
      "transactionId",
      "response.transaction_id",
      "response.transactionId",
      "data.transaction_id",
      "data.transactionId",
    ]) || transactionId;

  const messageValue = pickFirst(raw, [
    "message",
    "error",
    "response.message",
    "response.error",
    "data.message",
    "data.error",
  ]);

  return {
    raw,
    isPaid,
    status: statusValue || null,
    amount: toNumber(amountValue),
    transactionId: String(resolvedTransactionId),
    message: messageValue ? String(messageValue) : null,
  };
}
