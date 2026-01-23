"use client";
import { useEffect, useState } from "react";
import {
  FiCreditCard,
  FiList,
  FiDollarSign,
  FiAlertTriangle,
  FiCheckCircle,
  FiTrendingUp,
  FiArrowRight,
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
      queryClient.invalidateQueries(["user"]);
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

  // Don't render content while checking authentication
  if (authLoading) {
    return null;
  }

  const bankName = user?.bindCard?.bankName || "স্থাপন করা হয়নি";
  const bankNumber = user?.bindCard?.number || "স্থাপন করা হয়নি";
  const isCardSet = user?.bindCard?.number ? true : false;

  const min = 120;
  const max = 20000;

  const handleWithdraw = () => {
    const amt = Number(amount);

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
    <div className="min-h-screen max-w-lg mx-auto font-sans relative overflow-x-hidden bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
      <div className="pb-24 relative z-10">
        {/* HEADER */}
        <header className="pt-10 pb-3 px-5">
          <h1 className="text-sm font-black text-white text-center mb-2">
            টাকা উত্তোলন
          </h1>
        </header>

        <div className="px-5 space-y-4">
          {/* UNIQUE BALANCE CARD WITH GRADIENT */}
          <div className="relative overflow-hidden rounded-3xl shadow-2xl">
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-white "></div>
    
            {/* Content */}
            <div className="relative p-3 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm mb-3">
                <FiTrendingUp className="text-blue-500" size={24} />
              </div>
              <p className="text-xs text-blue-500 font-semibold mb-2">বর্তমান ব্যালেন্স</p>
              <h2 className="text-5xl font-black text-blue-500 mb-4 tracking-tight">
                ৳{user?.balance?.toLocaleString("en-IN")}
              </h2>
            </div>
          </div>

          {/* AMOUNT INPUT - MODERN DESIGN */}
          <div className="bg-white/40 backdrop-blur-sm rounded-2xl p-5 shadow-xl">
            <label className="text-xs font-bold text-slate-700 mb-3  flex items-center gap-2">
              <FiDollarSign size={14} className="text-blue-600" />
              উত্তোলনের পরিমান
            </label>
            <div className="relative">
              <input
                disabled={mutation.isPending}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-slate-50 to-blue-50 border-2 border-slate-200 text-slate-800 font-black text-2xl placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:from-white focus:to-white transition text-center"
                placeholder={`৳ ${min} - ${max}`}
                type="number"
              />
            </div>
            <div className="flex items-center justify-between mt-3 text-xs font-semibold">
              <span className="text-slate-500">সর্বনিম্ন: ৳{min}</span>
              <span className="text-slate-500">সর্বোচ্চ: ৳{max.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* WITHDRAW BUTTON - GRADIENT */}
          <button
            disabled={mutation.isPending} 
            onClick={handleWithdraw}
            className={`w-full py-4 rounded-2xl font-black text-base transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 relative overflow-hidden ${
                mutation.isPending 
                  ? "bg-slate-300 text-slate-500 cursor-not-allowed" 
                  : "bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
            }`}
          >
            {!mutation.isPending && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            )}
            <div className="relative flex items-center gap-3">
              {mutation.isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  প্রসেসিং হচ্ছে...
                </>
              ) : (
                <>
                  <FiCheckCircle size={20} />
                  টাকা উত্তোলন করুন
                </>
              )}
            </div>
          </button>

          {/* RULES SECTION - ACCORDION STYLE */}
          <div className=" backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-rose-50 to-pink-50 px-4 py-3 border-b border-rose-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center">
                  <FiAlertTriangle className="text-rose-600" size={16} />
                </div>
                <h3 className="font-black text-slate-800 text-sm">প্রত্যাহার নীতিমালা</h3>
              </div>
            </div>
            
            {/* Rules List */}
            <div className="p-4">
              <ul className="space-y-2.5">
                {[
                  "সময়: সকাল ৮টা থেকে - রাত ৮টা পর্যন্ত",
                  `সর্বনিম্ন উত্তোলন: ৳১২০ টাকা`,
                  `সর্বোচ্চ উত্তোলন: ৳${max} টাকা`,
                  "প্রত্যেক ট্রান্স্যাকশনে ফি ১০%",
                  "দৈনিক সর্বোচ্চ ৫ বার উত্তোলন সম্ভব",
                  "ভুল তথ্য দিলে লেনদেন বাতিল হতে পারে",
                ].map((rule, i) => (
                  <li key={i} className="flex items-start gap-3 text-xs text-slate-700 font-medium p-2 rounded-lg hover:bg-slate-50 transition">
                    <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-blue-600 font-black text-[10px]">{i + 1}</span>
                    </div>
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}