"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FiLoader, FiPackage, FiBarChart2, FiClock, FiCalendar, FiDollarSign } from "react-icons/fi";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

// Fetcher function using Axios
const fetchMyOrders = async () => {
  const response = await api.get("/packages/myorders");
  return response.data;
};

export default function MyPurchases() {
  // TanStack Query replacement for SWR
  const { data, isLoading } = useQuery({
    queryKey: ["myOrders"],
    queryFn: fetchMyOrders,
    refetchInterval: 60000, 
    refetchOnWindowFocus: true,
  });

  const orders = data?.orders || [];

  // Countdown Logic (Unchanged)
  const getTimeLeft = (nextPayout) => {
    const now = new Date();
    const payout = new Date(nextPayout);
    const diff = payout - now;
    if (diff <= 0) return "00:00:00";

    const hrs = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Clock Refresh
  const [, setRefresh] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setRefresh((p) => p + 1), 1000);
    return () => clearInterval(i);
  }, []);

  return (
    <div className="font-sans relative overflow-x-hidden text-slate-800">
      <div className="max-w-lg mx-auto bg-white min-h-screen pb-24 relative z-10">
        {/* HEADER */}
        <header className="sticky top-0 z-50 py-3 bg-white border-b border-gray-100 shadow-sm text-center">
            <h1 className="text-xl font-black text-slate-800 tracking-tight">
               আমার প্যাকেজসমূহ
            </h1>
        </header>

        <div className="p-5 space-y-4">
          
          {isLoading && (
            <div className="text-center py-20 px-6">
                <FiLoader size={32} className="animate-spin mx-auto text-[#4A90E2] opacity-50 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">ডাটা লোড হচ্ছে...</p>
            </div>
          )}

          {!isLoading && orders.length === 0 && (
            <div className="text-center py-20 px-6 bg-slate-50 rounded-[2.5rem] border border-gray-100">
                <FiPackage size={40} className="mx-auto mb-4 text-slate-300" />
                <p className="text-sm font-bold text-slate-500 mb-6">আপনি এখনো কোনো প্যাকেজ কেনেননি।</p>
                <Link href="/packages" className="inline-block px-8 py-3 bg-[#4A90E2] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-100 transition-all active:scale-95">
                    প্যাকেজ কিনুন
                </Link>
            </div>
          )}

          {/* ACTIVE PACKAGE LIST */}
          <div className="space-y-6">
            {orders.map((o) => (
              <div 
                key={o._id} 
                className="group relative bg-white border border-gray-100 rounded-[2.5rem] p-6 shadow-xl transition-all duration-300 hover:shadow-2xl hover:border-blue-100"
              >
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        {/* Package Info */}
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-1.5 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                                ACTIVE PLAN
                            </p>
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                                {o.package?.name || `Package #${o.packageId}`}
                            </h2>
                        </div>
                        
                        {/* Image/Icon */}
                        <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-slate-50 shadow-sm group-hover:scale-105 transition-transform shrink-0">
                            {o.package?.image ? (
                                <Image src={o.package?.image} alt="Package Icon" width={64} height={64} className="object-cover w-full h-full" />
                            ) : (
                                <div className="w-full h-full bg-slate-50 flex items-center justify-center">
                                    <FiPackage size={24} className="text-slate-300" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-2xl border border-gray-50 group-hover:bg-blue-50/50 group-hover:border-blue-100 transition-all">
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1.5 flex items-center gap-1.5">
                                <FiDollarSign className="text-blue-400" size={10} /> বিনিয়োগ
                            </p>
                            <p className="text-xl font-black text-slate-800 font-mono tracking-tight">৳{o.amount.toLocaleString("en-IN")}</p>
                        </div>
                        <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-2xl border border-gray-50 group-hover:bg-blue-50/50 group-hover:border-blue-100 transition-all">
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1.5 flex items-center gap-1.5">
                                <FiBarChart2 className="text-green-500" size={10} /> দৈনিক আয়
                            </p>
                            <p className="text-xl font-black text-green-600 font-mono tracking-tight">৳{o.dailyIncome.toLocaleString("en-IN")}</p>
                        </div>
                        <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-2xl border border-gray-50 group-hover:bg-blue-50/50 group-hover:border-blue-100 transition-all col-span-2">
                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1.5 flex items-center gap-1.5">
                                <FiCalendar className="text-pink-500" size={10} /> অবশিষ্ট মেয়াদ
                            </p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-xl font-black text-slate-800">
                                    {o.validDays} দিন 
                                </span>
                                <span className="text-[10px] font-bold text-slate-400"> / {o.package?.validDays} দিন মোট</span>
                            </div>
                        </div>
                    </div>

                    {/* COUNTDOWN TIMER */}
                    <div className="p-5 bg-gradient-to-br from-[#4A90E2] to-[#2C3E50] rounded-2xl shadow-xl shadow-blue-100 text-center relative overflow-hidden group/timer">
                        {/* Glow effect */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover/timer:scale-110 transition-transform"></div>

                        <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] flex items-center justify-center gap-2 mb-3">
                            <FiClock className="text-blue-200 animate-pulse" /> NEXT PAYOUT
                        </p>
                        <span className="text-5xl font-black text-white tracking-widest font-mono drop-shadow-lg leading-none">
                            {getTimeLeft(o.nextPayout)}
                        </span>
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}