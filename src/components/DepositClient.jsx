"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

const translations = {
  bn: {
    title: "ডিপোজিট",
    orderId: "অর্ডার আইডি",
    packageDeposit: "প্যাকেজ ডিপোজিট",
    amountLabel: "ডিপোজিট পরিমাণ",
    amountPlaceholder: "পরিমাণ লিখুন",
    amountLocked: "প্যাকেজের জন্য নির্ধারিত পরিমাণ",
    payNow: "Pay Now",
    processing: "Redirecting...",
    noteTitle: "নির্দেশনা",
    note1: "পেমেন্ট বাটনে ক্লিক করলে আপনি Fast Payment Gateway-তে চলে যাবেন।",
    note2: "সফল পেমেন্টের পর ব্যালেন্স অটোমেটিকলি যোগ হবে।",
    note3: "পেমেন্ট বাতিল করলে ডিপোজিট কনফার্ম হবে না।",
    amountRequired: "সঠিক amount দিন",
    createFailed: "Payment request তৈরি করা যায়নি",
    networkError: "Server error হয়েছে",
    successMessage: "পেমেন্ট সফল হয়েছে",
    failMessage: "পেমেন্ট ভেরিফাই হয়নি",
    cancelMessage: "পেমেন্ট বাতিল করা হয়েছে",
  },
  en: {
    title: "Deposit",
    orderId: "ORDER ID",
    packageDeposit: "Package Deposit",
    amountLabel: "Deposit Amount",
    amountPlaceholder: "Enter amount",
    amountLocked: "Fixed amount for selected package",
    payNow: "Pay Now",
    processing: "Redirecting...",
    noteTitle: "Instructions",
    note1: "Clicking pay will redirect you to Fast Payment Gateway.",
    note2: "After successful payment, your balance will be credited automatically.",
    note3: "If payment is cancelled, the deposit will not be approved.",
    amountRequired: "Please enter a valid amount",
    createFailed: "Could not create payment request",
    networkError: "Server error",
    successMessage: "Payment completed successfully",
    failMessage: "Payment verification failed",
    cancelMessage: "Payment was cancelled",
  },
};

const requestDeposit = async (payload) => {
  const response = await api.post("/deposit/request", payload);
  return response.data;
};

function parseAmount(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

export default function DepositClient() {
  const searchParams = useSearchParams();
  const packageId = searchParams.get("packageId");
  const amountFromQuery = searchParams.get("amount");

  const isPackageAmountLocked = Boolean(packageId && amountFromQuery);
  const [language, setLanguage] = useState("bn");
  const [customAmount, setCustomAmount] = useState(amountFromQuery || "");
  const { alerts, removeAlert, success, error, info } = useCustomAlert();

  const t = translations[language];

  const finalAmount = useMemo(() => {
    return isPackageAmountLocked
      ? parseAmount(amountFromQuery)
      : parseAmount(customAmount);
  }, [amountFromQuery, customAmount, isPackageAmountLocked]);

  useEffect(() => {
    const paymentStatus = searchParams.get("paymentStatus");
    if (!paymentStatus) return;

    const message = searchParams.get("message");
    if (paymentStatus === "success") {
      success(message || t.successMessage, 3000);
    } else if (paymentStatus === "cancelled") {
      info(message || t.cancelMessage, 3000);
    } else {
      error(message || t.failMessage, 3500);
    }

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("paymentStatus");
      url.searchParams.delete("message");
      window.history.replaceState({}, "", `${url.pathname}${url.search}`);
    }
  }, [searchParams, success, info, error, t.successMessage, t.cancelMessage, t.failMessage]);

  const mutation = useMutation({
    mutationFn: requestDeposit,
    onSuccess: (data) => {
      if (!data?.ok || !data?.paymentUrl) {
        error(data?.gatewayMessage || data?.error || t.createFailed);
        return;
      }

      window.location.href = data.paymentUrl;
    },
    onError: (err) => {
      const status = err?.response?.status;
      const serverMessage =
        err?.response?.data?.gatewayMessage ||
        err?.response?.data?.error ||
        err?.response?.data?.message;

      if (status === 401) {
        error(serverMessage || "Session expired. Please sign in again.");
        setTimeout(() => {
          window.location.href = "/signin";
        }, 700);
        return;
      }

      error(serverMessage || t.networkError);
    },
  });

  const submitDeposit = (e) => {
    e.preventDefault();

    if (!finalAmount || finalAmount <= 0) {
      error(t.amountRequired);
      return;
    }

    mutation.mutate({
      amount: finalAmount,
      packageId: packageId || null,
    });
  };

  return (
    <div className="max-w-lg mx-auto min-h-screen bg-[#F3F6FB] pb-20">
      <header className="bg-[#016647] text-white px-6 pt-12 pb-10 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">{t.title}</h1>
          <div className="text-sm border px-1 bg-[#0c7b57] border-white/40 rounded-full">
            <button
              onClick={() => setLanguage("bn")}
              className={`px-2 py-1 border-r border-r-white/30 ${
                language === "bn" ? "text-white font-semibold" : "text-white/70"
              }`}
            >
              বাং
            </button>
            <button
              onClick={() => setLanguage("en")}
              className={`px-2 py-1 ${
                language === "en" ? "text-white font-semibold" : "text-white/70"
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-white/80">
            {t.orderId}: {packageId || t.packageDeposit}
          </p>
          <p className="text-4xl font-black">
            ৳ {finalAmount > 0 ? finalAmount.toLocaleString("en-IN") : "0"}
          </p>
        </div>
      </header>

      <main className="px-5 -mt-6">
        <form
          onSubmit={submitDeposit}
          className="bg-white rounded-2xl shadow-lg p-5 space-y-5 border border-slate-100"
        >
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              {t.amountLabel}
            </label>
            <input
              type="number"
              min="10"
              step="0.01"
              value={isPackageAmountLocked ? finalAmount : customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder={t.amountPlaceholder}
              disabled={isPackageAmountLocked}
              className={`w-full px-4 py-3 rounded-xl border focus:outline-none ${
                isPackageAmountLocked
                  ? "bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-white border-slate-300 focus:border-[#016647]"
              }`}
            />
            {isPackageAmountLocked && (
              <p className="text-xs text-slate-500">{t.amountLocked}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className={`w-full rounded-xl py-3.5 text-white font-bold transition ${
              mutation.isPending
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-[#016647] hover:bg-[#01553c]"
            }`}
          >
            {mutation.isPending ? t.processing : t.payNow}
          </button>
        </form>

        <section className="mt-5 bg-white rounded-2xl shadow p-5 text-sm text-slate-600 space-y-2">
          <h2 className="font-bold text-slate-800">{t.noteTitle}</h2>
          <p>{t.note1}</p>
          <p>{t.note2}</p>
          <p>{t.note3}</p>
        </section>
      </main>

      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}
