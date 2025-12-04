"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FiShoppingCart } from "react-icons/fi";

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/packages/list");
      const data = await res.json();
      setPackages(data?.packages || []);
      setLoading(false);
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
      {/* HEADER */}
      <header className="sticky top-0 z-50 pt-1 bg-slate-800/80 backdrop-blur-sm text-center shadow-lg">
        <h1 className="text-2xl font-bold text-white py-3">প্যাকেজসমূহ</h1>
      </header>

      <div className="p-5 grid grid-cols-2 gap-5">
        {loading
          ? [...Array(4)].map((_, i) => (
              <div key={i} className="relative pt-8 animate-pulse">
                <div className="absolute -top-5 -left-6 w-20 h-20 bg-gray-800 rounded-full border-4 border-gray-900"></div>
                <div className="bg-[#0f0f0f] rounded-2xl border border-zinc-800 overflow-hidden">
                  <div className="w-full h-60 bg-gray-800"></div>
                  <div className="p-4 space-y-2">
                    <div className="h-5 w-1/3 bg-gray-700 rounded"></div>
                    <div className="h-4 w-3/4 bg-gray-700 rounded"></div>
                    <div className="h-4 w-2/3 bg-gray-700 rounded"></div>
                    <div className="h-10 w-full bg-gray-700 rounded-xl"></div>
                  </div>
                </div>
              </div>
            ))
          : packages.map((pkg) => (
              <div key={pkg._id} className="relative pt-8">
                {/* Badge */}
                <div className="absolute -top-5 -left-5 w-20 h-20 bg-[#151616] rounded-full flex items-center justify-center p-1 border-4 border-gray-900 shadow-lg z-10">
                  <div className="relative w-full h-full">
                    <Image
                      src={pkg?.image || "/prosesor2.jpeg"}
                      alt="Badge"
                      fill
                      className="object-contain rounded-full"
                    />
                  </div>
                </div>

                {/* CARD */}
                <div className="relative text-white rounded-2xl shadow-xl overflow-hidden hover:scale-[1.02] transition-transform duration-300 cursor-pointer bg-[#0f0f0f] border border-zinc-800">
                  {/* Image */}
                  <div className="relative w-full h-60">
                    {pkg.image && (
                      <Image src={pkg.image} alt={pkg.name} fill className="object-cover" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                  </div>

                  {/* Text + Button */}
                  <div className="absolute inset-0 p-4 flex flex-col justify-end">
                    <p className="text-sm bg-[#F2440A] p-1 px-2 rounded-md font-bold w-fit">
                      {pkg.name}
                    </p>
                    <p className="text-lg font-bold text-[#2899ff]">{pkg.amount} ৳</p>

                    <div className="text-sm mt-2 text-gray-200 space-y-1">
                      <p className="flex items-center gap-1">
                        <Image src="/check-mark.png" width={16} height={16} alt="" />
                        <span><b>দৈনিক আয়:</b> {pkg.dailyIncome} ৳</span>
                      </p>

                      <p className="flex items-center gap-1">
                        <Image src="/check-mark.png" width={16} height={16} alt="" />
                        <span><b>বিনিয়োগ চক্র:</b> {pkg.validDays} দিন</span>
                      </p>

                      <p className="flex items-center gap-1">
                        <Image src="/check-mark.png" width={16} height={16} alt="" />
                        <span><b>মোট আয়:</b> {pkg.totalIncome} ৳</span>
                      </p>
                    </div>

                    <button
                      onClick={() => handlePurchase(pkg._id)}
                      className="w-full mt-4 flex items-center justify-center gap-2 bg-[#2899ff] hover:bg-[#27A9F5] text-white py-2 rounded-xl shadow-md font-semibold"
                    >
                      <FiShoppingCart size={18} /> কিনুন
                    </button>
                  </div>

                  {/* Corner Medal */}
                  <div className="absolute bottom-0 right-0 w-12 h-12 p-2 bg-[#151616] rounded-tl-2xl shadow-lg border-t border-l border-gray-600">
                    <div className="relative w-full h-full">
                      <Image src="/bronze-medal1.png" alt="Logo" fill className="object-contain" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
