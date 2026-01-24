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
          {/* UNIQUE MODERN CARD DESIGN */}
          <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Decorative Background Pattern */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full -translate-y-12 translate-x-12"></div>
            <div className="absolute bottom-0 left-0 w-20 h-20 bg-orange-500/10 rounded-full translate-y-10 -translate-x-10"></div>
            
            {/* TOP SECTION - BALANCE with Gradient */}
            <div className="relative p-5 text-center bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700">
              {/* Decorative circles */}
              <div className="absolute top-3 left-3 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
              <div className="absolute bottom-3 right-3 w-12 h-12 bg-white/10 rounded-full blur-xl"></div>
              
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md shadow-lg mb-3 border border-white/30">
                  <FiTrendingUp className="text-white" size={22} />
                </div>
                <p className="text-[10px] text-white/80 font-semibold mb-1 uppercase tracking-widest">বর্তমান ব্যালেন্স</p>
                <h2 className="text-4xl font-black text-white mb-1 tracking-tight drop-shadow-lg">
                  ৳{user?.balance?.toLocaleString("en-IN")}
                </h2>
                <div className="inline-block px-3 py-0.5 bg-white/20 backdrop-blur-sm rounded-full">
                  <p className="text-[10px] text-white/90 font-medium">উপলব্ধ টাকা</p>
                </div>
              </div>
            </div>

            {/* BOTTOM SECTION - AMOUNT INPUT with Modern Design */}
            <div className="relative p-5 bg-gradient-to-br from-slate-50 to-white">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-orange-500 to-rose-500 rounded-full shadow-lg mb-3">
                  <div className="w-5 h-5 rounded-full bg-white/30 flex items-center justify-center">
                    <FiDollarSign size={12} className="text-white" />
                  </div>
                  <span className="text-xs font-bold text-white">উত্তোলনের পরিমান</span>
                </div>
              </div>
              
              <div className="relative">
                <input
                  disabled={mutation.isPending}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border-2 border-slate-200 text-slate-800 font-black text-3xl placeholder-slate-300 focus:outline-none focus:border-orange-500 focus:shadow-xl transition text-center shadow-md"
                  placeholder={`৳${min} - ৳${max} `}
                  type="number"
                />
                {/* Decorative corner accents */}
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-orange-500 rounded-tl-lg"></div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-orange-500 rounded-br-lg"></div>
              </div>
              
              {/* Min/Max Info with Icons */}
              <div className="flex items-center justify-between mt-4 px-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 rounded-lg">
                  <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                  <span className="text-[10px] font-semibold text-slate-600">সর্বনিম্ন:</span>
                  <span className="text-xs font-bold text-blue-600">৳{min}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-100 rounded-lg">
                  <div className="w-1 h-1 rounded-full bg-rose-500"></div>
                  <span className="text-[10px] font-semibold text-slate-600">সর্বোচ্চ:</span>
                  <span className="text-xs font-bold text-rose-600">৳{max.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* WITHDRAW BUTTON - GRADIENT */}
          <button
            disabled={mutation.isPending} 
            onClick={handleWithdraw}
            className={`w-full py-4 rounded-2xl font-black text-base transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 relative overflow-hidden ${
                mutation.isPending 
                  ? "bg-slate-200 text-slate-600 cursor-not-allowed" 
                  : " bg-blue-500 text-white"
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

          {/* RULES SECTION - SIMPLE LIST */}
          <div className="px-2">
            <div className="flex items-center gap-2 mb-3">
              <FiAlertTriangle className="text-rose-500" size={18} />
              <h3 className="font-bold text-slate-800 text-sm">প্রত্যাহার নীতিমালা</h3>
            </div>
            <ul className="space-y-3">
              {[
                "দৈনিক সময়: সকাল ৮টা – রাত ৮টা",
                "পরিমাণ সীমা: ১২০ – ২০,০০০ টাকা",
                "দৈনিক সর্বাধিক উত্তোলন: ৫ বার",
                "হ্যান্ডলিং ফি: ১০% ফি প্রযোজ্য, প্রক্রিয়াকে দ্রুত ও নিরাপদ রাখার জন্য",
                "সক্রিয়করণ: যেকোনো পরিমাণের অন্তত একটি লেনদেন করলে উত্তোলনের ফাংশন চালু হবে",
              ].map((rule, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5"></div>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}