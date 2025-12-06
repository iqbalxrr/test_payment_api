"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FiShoppingCart, FiZap, FiClock, FiTrendingUp } from "react-icons/fi";
import { BiSolidOffer } from "react-icons/bi";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";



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

export default function PackagesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/packages/list");
        const data = await res.json();
        setPackages(data?.packages || []);
      } catch (error) {
        console.error("Failed to load packages", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handlePurchase = (id) => {

    console.log(id);


    router.push(`/packages/${id}`);
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-color  pb-24 font-sans relative overflow-x-hidden">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#080a14]/70 backdrop-blur-xl border-b border-white/10 shadow-2xl">
        <div className="max-w-lg mx-auto py-4 text-center">
          <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 drop-shadow-lg">
            প্যাকেজসমূহ
          </h1>
        </div>
      </header>

      <div className="relative z-10 max-w-lg mx-auto p-5 space-y-8 mt-2">
        {loading
          ? [...Array(3)].map((_, i) => (
              <div
                key={i}
                className="rounded-3xl bg-[#131522] border border-white/5 p-6 animate-pulse h-80"
              ></div>
            ))
          : packages.map((pkg) => (
              <div
                key={pkg._id}
                className="group relative rounded-3xl transition-all duration-300 hover:-translate-y-2"
              >
                {/* Main Card Content */}
                <div className="relative bg-[#0f111a] rounded-[22px] p-5 h-full overflow-hidden">
                  {/* Decorative Background Elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-transparent rounded-bl-full z-0"></div>

                  {/* Header: Image & Price */}
                  <div className="flex items-center justify-between mb-6 relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-full border-2 border-cyan-400/50 p-1 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
                        <Image
                          src={pkg?.image || "/prosesor2.jpeg"}
                          alt={pkg.name}
                          fill
                          className="object-cover rounded-full"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-xs font-bold text-cyan-400 uppercase tracking-widest mb-1">
                          <BiSolidOffer size={14} /> Limited Offer
                        </div>
                        <h3 className="text-lg font-bold text-white leading-tight">
                          {pkg.name}
                        </h3>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-400 font-medium">
                        প্যাকেজ মূল্য
                      </p>
                      <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-orange-500 drop-shadow-sm">
                        {pkg.amount}৳
                      </h2>
                    </div>
                  </div>

                  {/* Profit Stats Grid - High Contrast */}
                  <div className="grid grid-cols-3 gap-3 mb-6 relative z-10">
                    <div className="bg-[#1a1d2d] rounded-2xl p-3 border border-gray-800 flex flex-col items-center justify-center text-center shadow-lg hover:bg-[#202436] transition-colors">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mb-2">
                        <FiZap className="text-blue-400" />
                      </div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">
                        দৈনিক আয়
                      </p>
                      <p className="text-sm font-bold text-blue-100">
                        {pkg.dailyIncome} ৳
                      </p>
                    </div>

                    <div className="bg-[#1a1d2d] rounded-2xl p-3 border border-gray-800 flex flex-col items-center justify-center text-center shadow-lg hover:bg-[#202436] transition-colors">
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center mb-2">
                        <FiClock className="text-purple-400" />
                      </div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">
                        মেয়াদ
                      </p>
                      <p className="text-sm font-bold text-purple-100">
                        {pkg.validDays} দিন
                      </p>
                    </div>

                    <div className="bg-[#1a1d2d] rounded-2xl p-3 border border-gray-800 flex flex-col items-center justify-center text-center shadow-lg hover:bg-[#202436] transition-colors">
                      <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center mb-2">
                        <FiTrendingUp className="text-green-400" />
                      </div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">
                        মোট লাভ
                      </p>
                      <p className="text-sm font-bold text-green-100">
                        {pkg.totalIncome} ৳
                      </p>
                    </div>
                  </div>

                  {/* Action Button - Needs to be IRRESISTIBLE */}
                  <button
                    onClick={() => handlePurchase(pkg._id)}
                    className="relative z-10 w-full group/btn overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 p-[1px] shadow-[0_0_20px_rgba(192,38,211,0.5)] hover:shadow-[0_0_30px_rgba(192,38,211,0.7)] transition-all duration-300"
                  >
                    <div className="relative h-full w-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 rounded-xl flex items-center justify-center py-3.5 transition-all group-hover/btn:bg-opacity-90">
                      <span className="font-bold text-white text-lg tracking-wide flex items-center gap-2">
                        <FiShoppingCart className="animate-bounce" /> প্ল্যানটি
                        দেখুন
                      </span>
                    </div>
                    {/* Shine Animation */}
                    <div className="absolute top-0 -left-[100%] h-full w-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-all duration-700 group-hover/btn:left-[100%]"></div>
                  </button>
                </div>
              </div>
            ))}
      </div>

      {/* Animation Styles */}
      <style jsx global>{`
        @keyframes gradient-xy {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        .animate-gradient-xy {
          background-size: 200% 200%;
          animation: gradient-xy 3s ease infinite;
        }
      `}</style>
    </div>
  );
}
