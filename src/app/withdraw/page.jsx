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
      <div className="max-w-lg mx-auto bg-color pb-24 relative z-10">
        {/* HEADER */}
        <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
          <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-violet-600 tracking-wider">
            টাকা উত্তোলন
          </h1>
        </header>

        <div className="p-5 space-y-6">
          {/* BALANCE CARD */}
          <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-green-500/50 via-cyan-500/50 to-blue-500/50">
            <div className="bg-[#10121b] rounded-[23px] p-6 relative overflow-hidden text-center">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 blur-[40px] rounded-full"></div>
              <p className="text-gray-400 font-bold uppercase text-xs tracking-widest mb-2 flex items-center justify-center gap-2">
                <FiActivity className="text-green-400" /> বর্তমান ব্যালেন্স
              </p>
              <div className="flex items-center justify-center gap-1">
                <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-green-100 to-cyan-200">
                  ৳ {user?.balance?.toLocaleString("en-IN")}.00
                </span>
              </div>
              <div className="mt-4 flex justify-center">
                <Link
                  href="/record-history"
                  className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-cyan-400 transition bg-white/5 px-3 py-1 rounded-full border border-white/10"
                >
                  <FiList /> হিস্টোরি দেখুন
                </Link>
              </div>
            </div>
          </div>

          {/* BANK INFO */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm font-bold text-gray-300 px-1">
              <span>ব্যাংক তথ্য</span>
              {!isCardSet && (
                <span className="text-red-400 text-xs animate-pulse">
                  কার্ড স্থাপন করা নেই!
                </span>
              )}
            </div>

            <div className="bg-[#12141e] border border-white/10 rounded-xl p-4 relative group">
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600">
                <FiLock size={20} />
              </div>
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">ব্যাংক নাম</p>
              <p className={`font-bold text-lg ${!isCardSet ? "text-red-400" : "text-cyan-400"}`}>
                {bankName}
              </p>
            </div>

            <div className="bg-[#12141e] border border-white/10 rounded-xl p-4 relative group">
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600">
                <FiLock size={20} />
              </div>
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">একাউন্ট নাম্বার</p>
              <p className={`font-mono font-bold text-lg ${!isCardSet ? "text-red-400" : "text-gray-200"}`}>
                {bankNumber}
              </p>
            </div>

            {!isCardSet && (
              <Link
                href="/add-bank"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-dashed border-cyan-500/50 text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 transition font-bold"
              >
                <FiCreditCard /> ব্যাংক কার্ড যুক্ত করুন
              </Link>
            )}
          </div>

          {/* AMOUNT INPUT */}
          <div className="space-y-2 pt-2">
            <label className="text-sm font-bold text-gray-300 px-1">উত্তোলনের পরিমান</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-green-500">
                <FiDollarSign size={20} />
              </div>
              <input
                disabled={mutation.isPending}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-[#0f111a] border border-white/10 text-white font-bold text-lg placeholder-gray-600 focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/50 transition-all shadow-inner"
                placeholder={`৳ ${min} - ${max}`}
                type="number"
              />
            </div>
          </div>

          {/* WITHDRAW BUTTON */}
          <button
            disabled={mutation.isPending} 
            onClick={handleWithdraw}
            className={`relative w-full group/btn overflow-hidden rounded-xl p-[1px] transition-all duration-300 mt-4 ${
                mutation.isPending ? "opacity-70 cursor-not-allowed" : "bg-gradient-to-r from-green-600 to-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
            }`}
          >
            <div className="relative h-full w-full bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl flex items-center justify-center py-4 transition-all group-hover/btn:bg-opacity-90">
              <span className="font-bold text-white text-lg tracking-wide flex items-center gap-2">
                {mutation.isPending ? "প্রসেসিং হচ্ছে..." : "টাকা উত্তোলন করুন"} <FiCheckCircle />
              </span>
            </div>
            {!mutation.isPending && (
                <div className="absolute top-0 -left-[100%] h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-all duration-700 group-hover/btn:left-[100%]"></div>
            )}
          </button>

          {/* RULES SECTION */}
          <div className="bg-[#151825] border border-white/5 rounded-2xl p-5 mt-8">
            <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
              <FiAlertTriangle className="text-yellow-500" />
              <h3 className="font-bold text-gray-200">প্রত্যাহার নীতিমালা</h3>
            </div>
            <ul className="space-y-3">
              {[
                "সময়: সকাল ৮টা থেকে - রাত ৮টা পর্যন্ত",
                `সর্বনিম্ন উত্তোলন: ৳১২০ টাকা`,
                `সর্বোচ্চ উত্তোলন: ৳${max} টাকা`,
                "প্রত্যেক ট্রান্স্যাকশনে ফি ১০%",
                "দৈনিক সর্বোচ্চ ৫ বার উত্তোলন সম্ভব",
                "ভুল তথ্য দিলে লেনদেন বাতিল হতে পারে",
              ].map((rule, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5 shrink-0"></div>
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