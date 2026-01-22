"use client";
import { useEffect, useState } from "react";
import {
  FiCreditCard,
  FiList,
  FiLock,
  FiDollarSign,
  FiAlertTriangle,
  FiCheckCircle,
  FiActivity,
} from "react-icons/fi";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

import Swal from "sweetalert2";

const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

const submitWithdraw = async (data) => {
  const response = await api.post("/withdraw", data);
  return response.data;
};

export default function Withdraw() {
  const { user, refreshUser, loading: authLoading } = useAuth();
  const [amount, setAmount] = useState("");
  const queryClient = useQueryClient();

  // React Query Mutation
  const mutation = useMutation({
    mutationFn: submitWithdraw,
    onSuccess: async (data) => {
      Toast.fire({
        icon: "success",
        title: "উত্তোলনের আবেদন সফলভাবে জমা হয়েছে!",
      });
      setAmount("");
      await refreshUser();
      queryClient.invalidateQueries(["user"]); // Invalidate user data if fetched via query elsewhere
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.error || "Failed";
      Toast.fire({
        icon: "error",
        title: errorMessage,
      });
    },
  });

  /* ---------- Auto Redirect ---------- */
  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = "/signin";
    }
  }, [authLoading, user]);

  const bankName = user?.bindCard?.bankName || "স্থাপন করা হয়নি";
  const bankNumber = user?.bindCard?.number || "স্থাপন করা হয়নি";
  const isCardSet = user?.bindCard?.number ? true : false;

  const min = 120;
  const max = 20000;

  const handleWithdraw = () => {
    const amt = Number(amount);

    // ১. প্রাথমিক ভ্যালিডেশন
    if (mutation.isPending) return; 
    if (!amt) return Toast.fire({ icon: "error", title: "পরিমান লিখুন!" });
    if (!isCardSet)
      return Toast.fire({
        icon: "error",
        title: "আগে ব্যাংক কার্ড যুক্ত করুন!",
      });

    if (amt > user?.balance)
      return Toast.fire({ icon: "error", title: `পর্যাপ্ত ব্যালেন্স নেই` });

    if (amt < min)
      return Toast.fire({ icon: "error", title: `সর্বনিম্ন ${min} টাকা` });

    if (amt > max)
      return Toast.fire({ icon: "error", title: `সর্বোচ্চ ${max} টাকা` });

    mutation.mutate({
      amount: amt,
      method: bankName,
      account: bankNumber,
    });
  };

  return (
    <div className="min-h-screen font-sans relative overflow-x-hidden text-white">
      <div className="max-w-lg mx-auto bg-white min-h-screen pb-24 relative z-10">
        {/* HEADER */}
        <header className="sticky top-0 z-50 py-3 bg-white border-b border-gray-100 shadow-sm text-center">
          <h1 className="text-xl font-black text-slate-800 tracking-tight">
            টাকা উত্তোলন
          </h1>
        </header>

        <div className="p-5 space-y-6">
          {/* BALANCE CARD */}
          <div className="relative rounded-4xl p-8 bg-linear-to-br from-[#4A90E2] to-[#2C3E50] shadow-2xl overflow-hidden text-center">
            {/* Decorations */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>

            <p className="text-white/60 font-black uppercase text-[10px] tracking-widest mb-3 flex items-center justify-center gap-2">
              <FiActivity size={12} className="text-white/80" /> বর্তমান ব্যালেন্স
            </p>
            <div className="flex items-baseline justify-center gap-1.5">
              <span className="text-2xl font-black text-white/80">৳</span>
              <span className="text-5xl font-black text-white tracking-tight leading-none">
                {user?.balance?.toLocaleString("en-IN")}
              </span>
              <span className="text-xl font-black text-white/40">.00</span>
            </div>
            <div className="mt-8 flex justify-center">
              <Link
                href="/record-history"
                className="flex items-center gap-2 text-[10px] font-black text-white/90 uppercase tracking-widest hover:text-white transition bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md border border-white/20"
              >
                <FiList size={14} /> হিস্টোরি দেখুন
              </Link>
            </div>
          </div>

          {/* BANK INFO */}
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
              <span>ব্যাংক তথ্য</span>
              {!isCardSet && (
                <span className="text-pink-500 animate-pulse">
                  কার্ড স্থাপন করা নেই!
                </span>
              )}
            </div>

            <div className="bg-slate-50 border border-gray-100 rounded-2xl p-5 relative group transition-all hover:border-blue-100">
              <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-200 group-hover:text-blue-200 transition-colors">
                <FiLock size={18} />
              </div>
              <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1.5">ব্যাংক নাম</p>
              <p className={`font-black text-base ${!isCardSet ? "text-pink-400" : "text-slate-700"}`}>
                {bankName}
              </p>
            </div>

            <div className="bg-slate-50 border border-gray-100 rounded-2xl p-5 relative group transition-all hover:border-blue-100">
              <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-200 group-hover:text-blue-200 transition-colors">
                <FiLock size={18} />
              </div>
              <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1.5">একাউন্ট নাম্বার</p>
              <p className={`font-black text-lg tracking-wider ${!isCardSet ? "text-pink-400" : "text-slate-800"}`}>
                {bankNumber}
              </p>
            </div>

            {!isCardSet && (
              <Link
                href="/add-bank"
                className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl border-2 border-dashed border-blue-200 text-[#4A90E2] bg-blue-50/50 hover:bg-blue-50 transition-all font-black text-sm uppercase tracking-widest"
              >
                <FiCreditCard size={18} /> ব্যাংক কার্ড যুক্ত করুন
              </Link>
            )}
          </div>

          {/* AMOUNT INPUT */}
          <div className="space-y-3 pt-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">উত্তোলনের পরিমান</label>
            <div className="relative group">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#4A90E2] group-focus-within:scale-110 transition-transform">
                <FiDollarSign size={20} />
              </div>
              <input
                disabled={mutation.isPending}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-14 pr-6 py-5 rounded-3xl bg-slate-50 border border-gray-100 text-[#2C3E50] font-black text-xl placeholder-slate-300 focus:outline-none focus:border-[#4A90E2] focus:bg-white transition-all shadow-inner"
                placeholder={`৳ ${min} - ${max}`}
                type="number"
              />
            </div>
          </div>

          {/* WITHDRAW BUTTON */}
          <button
            disabled={mutation.isPending} 
            onClick={handleWithdraw}
            className={`w-full py-5 rounded-3xl font-black text-sm uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
                mutation.isPending 
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none" 
                  : "bg-linear-to-r from-[#4A90E2] to-[#2C3E50] text-white shadow-blue-100 hover:shadow-2xl"
            }`}
          >
            <div className="flex items-center justify-center gap-3">
              <span>{mutation.isPending ? "প্রসেসিং হচ্ছে..." : "টাকা উত্তোলন করুন"}</span>
              {!mutation.isPending && <FiCheckCircle size={18} />}
            </div>
          </button>

          {/* RULES SECTION */}
          <div className="bg-slate-50 border border-gray-100 rounded-4xl p-6 mt-8">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
              <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-500">
                <FiAlertTriangle size={18} />
              </div>
              <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">প্রত্যাহার নীতিমালা</h3>
            </div>
            <ul className="space-y-4">
              {[
                "সময়: সকাল ৮টা থেকে - রাত ৮টা পর্যন্ত",
                `সর্বনিম্ন উত্তোলন: ৳১২০ টাকা`,
                `সর্বোচ্চ উত্তোলন: ৳${max} টাকা`,
                "প্রত্যেক ট্রান্স্যাকশনে ফি ১০%",
                "দৈনিক সর্বোচ্চ ৫ বার উত্তোলন সম্ভব",
                "ভুল তথ্য দিলে লেনদেন বাতিল হতে পারে",
              ].map((rule, i) => (
                <li key={i} className="flex items-start gap-4 text-[13px] text-slate-500 font-bold">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#4A90E2] mt-1.5 shrink-0 shadow-sm animate-pulse"></div>
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}