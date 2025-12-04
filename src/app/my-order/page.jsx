"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function MyPurchases() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Orders
  useEffect(() => {
    fetch("/api/packages/myorders")
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) setOrders(data.orders);
        setLoading(false);
      });
  }, []);

  // Countdown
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
    <div className="max-w-lg mx-auto min-h-screen pb-20 bg-gray-900">

      {/* 🔥 Header */}
      <header className="sticky top-0 z-50 pt-1 bg-slate-800/80 backdrop-blur-sm text-center shadow-lg">
        <Image src="/amd.png" alt="Logo" width={120} height={40} className="mx-auto" />
      </header>

      <div className="p-4">

        {loading && <p className="text-center text-gray-400 py-6">Loading...</p>}

        {!loading && orders.length === 0 && (
          <p className="text-center py-6 text-gray-400">কোনো প্যাকেজ কেনা হয়নি</p>
        )}

        {/* 🔥 Card Grid */}
        <div className="grid grid-cols-2 gap-3">
          {orders.map((o) => (
            <div key={o._id} className="relative pt-6">

              {/* 🔥 Badge */}
              <div className="absolute -top-1 -left-3 w-15 h-15 bg-[#151616] rounded-full flex items-center justify-center p-1 border-4 border-gray-900 shadow-lg z-10">
                <div className="relative w-full h-full">
                  <Image
                    src={o.package?.image || "/prosesor2.jpeg"}
                    alt="Badge"
                    fill
                    className="object-contain rounded-full"
                  />
                </div>
              </div>

              {/* 🔥 Main Card */}
              <div className="relative text-white rounded-2xl shadow-xl overflow-hidden hover:scale-[1.02] transition-transform duration-300 bg-[#0f0f0f] border border-zinc-800">

                {/* Image */}
                {o.package?.image && (
                  <div className="relative w-full h-48">
                    <Image src={o.package.image} alt="Package" fill className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                  </div>
                )}

                {/* Body */}
                <div className="absolute inset-0 p-2 flex flex-col justify-end">
                  <p className="text-sm bg-[#f2440a] font-bold px-2 rounded-md w-fit">
                    {o.package?.name || `Package #${o.packageId}`}
                  </p>

                  <p className="text-lg font-bold text-[#2899ff]">{o.amount} ৳</p>

                  <div className="text-sm mt-2 text-gray-200 space-y-1">
                    <p>💰 দৈনিক আয়: <b>{o.dailyIncome} ৳</b></p>
                    <p>⌛ বাকি দিন: <b>{o.validDays}</b></p>
                  </div>

                  <div className="mt-2 text-[15px] font-semibold text-green-400">
                    ⏳ পরবর্তী ইনকামঃ <br />{" "}
                    <span className="text-xl font-bold">{getTimeLeft(o.nextPayout)}</span>
                  </div>
                </div>

                {/* Corner Medal */}
                <div className="absolute bottom-0 right-0 w-12 h-12 p-2 bg-[#151616] rounded-tl-2xl shadow-lg border-t border-l border-gray-600">
                  <div className="relative w-full h-full">
                    <Image src="/bronze-medal1.png" alt="Medal" fill className="object-contain" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
