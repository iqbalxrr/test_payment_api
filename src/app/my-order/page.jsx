"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { FiLoader, FiPackage, FiClock, FiCalendar, FiArrowUpCircle, FiTrendingUp } from "react-icons/fi";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";
import DotsLoader from "@/components/Loader";

// Fetcher function using Axios
const fetchMyOrders = async () => {
  const response = await api.get("/packages/myorders");
  return response.data;
};

export default function MyPurchases() {
  const { user, loading } = useAuth();

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);

  // TanStack Query replacement for SWR
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["myOrders"],
    queryFn: fetchMyOrders,
    enabled: !!user, // Only fetch if user is logged in
    refetchInterval: 5000, // Refetch every 5 seconds for real-time updates
    refetchOnWindowFocus: "stale", // Refetch if data is stale when window is focused
    staleTime: 3000, // Data is considered stale after 3 seconds
  });

  const orders = useMemo(() => data?.orders || [], [data]);
  
  // Auto-refetch when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refetch();
      }
    };
    
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [refetch]);

  // Countdown Logic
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

  // Auto-refetch when countdown ends
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = new Date();
      const needsRefetch = orders.some((o) => {
        const payout = new Date(o.nextPayout);
        const diff = payout - now;
        // Trigger refetch if timer is within the window of 0 to -1 seconds indicating it just finished
        return diff <= 0 && diff > -2000;
      });

      if (needsRefetch) {
        refetch();
      }
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [orders, refetch]);

  // Show loader while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen max-w-lg mx-auto flex items-center justify-center bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
        <DotsLoader />
      </div>
    );
  }

  // Don't render if not authenticated
  if (!user) return null;


  return (
    <div className="font-sans max-w-lg mx-auto relative overflow-x-hidden bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50 min-h-screen">
      <div className=" pb-24 relative z-10">
        {/* HEADER */}
        <header className=" pt-10 pb-2  ">
          <h1 className="text-sm font-black text-white text-center">
           আমার পণ্য
          </h1>
        </header>

        <div className="p-5 space-y-4">
          
          {isLoading && (
            <div className="text-center py-20 px-6">
              <FiLoader size={32} className="animate-spin mx-auto text-orange-500 opacity-50 mb-4" />
              <p className="text-xs font-bold text-slate-500">ডাটা লোড হচ্ছে...</p>
            </div>
          )}

          {!isLoading && orders.length === 0 && (
            <div className="text-center py-20 px-6 bg-white/60 backdrop-blur-sm rounded-3xl border border-white/50">
              <FiPackage size={48} className="mx-auto mb-4 text-slate-300" />
              <p className="text-sm font-bold text-slate-600 mb-6">আপনি এখনো কোনো প্যাকেজ কেনেননি।</p>
              <Link href="/" className="inline-block px-8 py-3 bg-orange-500 text-white rounded-2xl font-black text-sm shadow-lg shadow-orange-500/30 transition-all active:scale-95">
                প্যাকেজ কিনুন
              </Link>
            </div>
          )}

          {/* TIMELINE STYLE ORDER LIST */}
          <div className="space-y-5">
            {orders.map((o, index) => (
              <div 
                key={o._id} 
                className="relative"
              >
                {/* Timeline Connector */}
                {index !== orders.length - 1 && (
                  <div className="absolute left-8 top-20 bottom-0 w-0.5 bg-gradient-to-b from-orange-300 to-transparent"></div>
                )}

                <div className="flex gap-4">
                  {/* Timeline Dot & Image */}
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-white">
                      {o.package?.image ? (
                        <Image src={o.package?.image} alt="Package" width={64} height={64} className="object-cover w-full h-full" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-orange-100 to-pink-100 flex items-center justify-center">
                          <FiPackage size={24} className="text-orange-400" />
                        </div>
                      )}
                    </div>
                    {/* Active Indicator */}
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    </div>
                  </div>

                  {/* Content Card */}
                  <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-white/50 shadow-lg">
                    {/* Package Name */}
                    <div className="mb-4">
                      <p className="text-xs font-bold text-orange-500 mb-1">ACTIVE PLAN</p>
                      <h2 className="text-xl font-black text-slate-800">
                        {o.package?.name || `Package #${o.packageId}`}
                      </h2>
                    </div>

                    {/* Stats - Horizontal Pills */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      <div className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white px-4 py-2 rounded-full">
                        {/* <FiArrowUpCircle size={14} /> */}
                        <span className="text-sm font-bold">৳{o.amount.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full">
                        {/* <FiTrendingUp size={14} /> */}
                        <span className="text-sm font-bold">দৈনিক-৳{o.dailyIncome.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-5 py-2 rounded-full">
                        {/* <FiCalendar size={14} /> */}
                        <span className="text-sm font-bold">{o.validDays} দিন বাকি</span>
                      </div>
                    </div>

                    {/* Countdown Timer - Compact */}
                    <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl p-4 text-center">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <FiClock className="text-orange-400 animate-pulse" size={14} />
                        <p className="text-xs font-bold text-white/70">NEXT PAYOUT</p>
                      </div>
                      <span className="text-3xl font-black text-white tracking-wider font-mono">
                        {getTimeLeft(o.nextPayout)}
                      </span>
                    </div>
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