"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FiShoppingCart } from "react-icons/fi";

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/packages/list");
      const data = await res.json();
      setPackages(data?.packages || []);
    }
    load();
  }, []);

  const handlePurchase = async (id) => {
    const res = await fetch("/api/packages/purchase", {
      method: "POST",
      body: JSON.stringify({ packageId: id }),
    });

    if (res.redirected) {
      window.location.href = res.url;
      return;
    }

    const data = await res.json();
    if (data.ok) {
      alert("Purchase Successful");
      window.location.reload();
    } else {
      alert(data.error || "Something went wrong");
    }
  };

  return (
    <div className="max-w-lg mx-auto pb-20 bg-gray-900">
      {/* 🔥 Header Added */}
      <header className="sticky top-0 z-50 pt-1 bg-slate-800/80 backdrop-blur-sm text-center shadow-lg">
        <Image
          src="/amd.png"
          alt="Aramco Logo"
          width={120}
          height={40}
          className="mx-auto"
        />
      </header>

      <div className="p-5 grid grid-cols-1  gap-6">
        {packages.map((pkg) => (
          <div
            key={pkg._id}
            className="bg-[#0f0f0f] text-white rounded-2xl shadow-xl border border-zinc-800 overflow-hidden hover:scale-[1.02] transition cursor-pointer"
          >
            <div className="relative w-full h-60 bg-black">
              {pkg.image && (
                <Image
                  src={pkg.image}
                  alt={pkg.name}
                  fill
                  className="object-cover opacity-90"
                />
              )}
              <div className="absolute bottom-2 left-2 bg-[#ff5500] px-3 py-1 text-sm font-bold rounded-md">
                {pkg.name}
              </div>
            </div>

            <div className="p-4">
              <p className="text-lg font-bold text-[#ff9900]">
                {pkg.amount} ৳
              </p>

              <div className="text-sm mt-2 text-gray-300 space-y-1">
                <p>
                  <b>দৈনিক আয়:</b> {pkg.dailyIncome} ৳
                </p>
                <p>
                  <b>বিনিয়োগ চক্র:</b> {pkg.validDays} দিন
                </p>
                <p>
                  <b>মোট আয়:</b> {pkg.totalIncome} ৳
                </p>
              </div>

              <button
                onClick={() => handlePurchase(pkg._id)}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-[#ff5500] hover:bg-[#ff3300] text-white py-2 rounded-xl shadow-md font-semibold"
              >
                <FiShoppingCart size={18} /> কিনুন
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
