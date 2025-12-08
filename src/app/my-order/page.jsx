"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FiLoader, FiPackage, FiBarChart2, FiClock, FiCalendar, FiDollarSign } from "react-icons/fi";
import Link from "next/link";

export default function MyPurchases() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Orders
  useEffect(() => {
    fetch("/api/packages/myorders")
      .then((res) => res.json())
      .then((data) => {
        // Ensure that order list is reversed to show newest first
        if (data.ok) setOrders(data.orders.reverse()); 
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setOrders([]);
      });
  }, []);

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

  return (
    <div className=" font-sans relative overflow-x-hidden text-white">

      <div className="max-w-lg mx-auto bg-color min-h-screen pb-24 relative z-10">
        {/* HEADER */}
        <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400 tracking-wider">
               আমার প্যাকেজসমূহ
            </h1>
        </header>

        <div className="p-5 space-y-4">
          
          {loading && (
            <div className="text-center py-10">
                <FiLoader size={30} className="animate-spin mx-auto text-cyan-400" />
                <p className="text-gray-400 mt-3">ডাটা লোড হচ্ছে...</p>
            </div>
          )}

          {!loading && orders.length === 0 && (
            <div className="text-center py-10 text-gray-500 opacity-80">
                <FiPackage size={40} className="mx-auto mb-2" />
                <p>আপনি এখনো কোনো প্যাকেজ কেনেননি।</p>
                <Link href="/packages" className="text-cyan-400 font-bold mt-2 inline-block hover:underline">
                    প্যাকেজ কিনতে এখানে ক্লিক করুন
                </Link>
            </div>
          )}

          {/* ACTIVE PACKAGE LIST */}
          <div className="space-y-4">
            {orders.map((o) => (
              <div 
                key={o._id} 
                className="relative p-[1px] rounded-2xl 
                           bg-gradient-to-br from-green-500/50 via-cyan-500/50 to-blue-500/50 
                          transition-all duration-300"
              >
                <div className="bg-[#12141e] rounded-[15px] p-4 relative overflow-hidden">
                    {/* Background Glow */}
                    <div className="absolute top-0 left-0 w-24 h-24 bg-cyan-500/10 blur-[40px] rounded-full"></div>

                    <div className="flex justify-between items-start mb-3">
                        {/* Package Info */}
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                                অ্যাক্টিভ প্যাকেজ
                            </p>
                            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-cyan-300">
                                {o.package?.name || `Package #${o.packageId}`}
                            </h2>
                        </div>
                        
                        {/* Image/Icon */}
                        <div className="w-16 h-16 rounded-full overflow-hidden border border-white/20 shrink-0">
                            {o.package?.image ? (
                                <Image src={o.package?.image} alt="Package Icon" width={64} height={64} className="object-cover w-full h-full" />
                            ) : (
                                <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                                    <FiPackage size={24} className="text-white" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 border-t border-white/5 pt-3">
                        <div className="bg-[#0f111a] p-3 rounded-lg border border-cyan-500/10">
                            <p className="text-xs text-gray-400 flex items-center gap-1"><FiDollarSign className="text-green-400" /> বিনিয়োগ</p>
                            <p className="text-lg font-bold text-cyan-400 font-mono">৳{o.amount}</p>
                        </div>
                        <div className="bg-[#0f111a] p-3 rounded-lg border border-green-500/10">
                            <p className="text-xs text-gray-400 flex items-center gap-1"><FiBarChart2 className="text-green-400" /> দৈনিক আয়</p>
                            <p className="text-lg font-bold text-green-400 font-mono">৳{o.dailyIncome}</p>
                        </div>
                        <div className="bg-[#0f111a] p-3 rounded-lg border border-purple-500/10 col-span-2">
                            <p className="text-xs text-gray-400 flex items-center gap-1"><FiCalendar className="text-purple-400" /> মেয়াদ</p>
                            <p className="text-lg font-bold text-purple-400">
                                {o.validDays} দিন বাকি 
                                <span className="text-sm text-gray-500 ml-2"> (মোট: {o.package?.validDays} দিন)</span>
                            </p>
                        </div>
                    </div>

                    {/* COUNTDOWN TIMER (The Neon Focal Point) */}
                    <div className="mt-4 p-3 bg-black/40 rounded-lg text-center border border-white/5">
                        <p className="text-sm font-semibold text-gray-400 flex items-center justify-center gap-2 mb-1">
                            <FiClock className="text-yellow-400 animate-pulse" /> পরবর্তী ইনকাম সময়:
                        </p>
                        <span className="text-4xl md:text-5xl font-mono font-extrabold text-lime-400 drop-shadow-[0_0_12px_rgba(163,230,53,0.8)] leading-none">
                            {getTimeLeft(o.nextPayout)}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">ঘন্টা : মিনিট : সেকেন্ড</p>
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