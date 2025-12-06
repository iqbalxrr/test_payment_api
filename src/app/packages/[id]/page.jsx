
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation"; 
import { 
  FiShoppingCart, 
  FiZap, 
  FiClock, 
  FiTrendingUp, 
  FiCheckCircle, 
  FiInfo,
  FiChevronLeft
} from "react-icons/fi";
import { BiSolidOffer } from "react-icons/bi";
import Swal from "sweetalert2";

// SweetAlert2 Toast Mixin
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

export default function PackageDetailsPage() {
    const router = useRouter();
    const { id } = useParams(); 
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  
console.log("PACKAGE PAGE PARAMS:", useParams());
  // ডাটা লোড করা
  useEffect(() => {
    async function loadPackage() {
      try {
        
        const res = await fetch(`/api/packages/${id}`); 
        
        if(res.ok){
             const data = await res.json();
             console.log(data);
             setPkg(data?.package || data); 
        }
      } catch (error) {
        console.error("Failed to load package details", error);
        Toast.fire({ icon: "error", title: "প্যাকেজ লোড ব্যর্থ!" });
      } finally {
        setLoading(false);
      }
    }

    if (id) loadPackage();
  }, [id]);

  // কেনা ফাংশন (আপনার আগের পেজ থেকে নেওয়া)
  const handlePurchase = async () => {
    if (!pkg) return;

    // কনফার্মেশন অ্যালার্ট (অপশনাল, ইউজার এক্সপেরিয়েন্সের জন্য ভালো)
    const result = await Swal.fire({
      title: 'আপনি কি নিশ্চিত?',
      text: `${pkg.amount} টাকা দিয়ে প্যাকেজটি কিনতে চান?`,
      icon: 'question',
      background: '#1a1d2d',
      color: '#fff',
      showCancelButton: true,
      confirmButtonColor: '#d946ef', // fuchsia-500
      cancelButtonColor: '#d33',
      confirmButtonText: 'হ্যাঁ, কিনুন!',
      cancelButtonText: 'না'
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch("/api/packages/purchase", {
        method: "POST",
        body: JSON.stringify({ packageId: pkg._id }),
      });

      if (res.redirected) {
        window.location.href = res.url;
        return;
      }

      const data = await res.json();
      if (data.ok) {
        Toast.fire({
          icon: "success",
          title: "সফলভাবে কেনা হয়েছে!",
        });
        setTimeout(() => {
          window.location.href = "/my-order";
        }, 1000);
      } else {
        Toast.fire({
          icon: "error",
          title: data.message || "ব্যালেন্স অপর্যাপ্ত বা নেটওয়ার্ক সমস্যা!",
        });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "সার্ভার এরর!" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-[#080a14] flex items-center justify-center">
         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-[#080a14] flex flex-col items-center justify-center text-white">
        <p>প্যাকেজ পাওয়া যায়নি</p>
        <button onClick={() => router.back()} className="mt-4 text-cyan-400">ফিরে যান</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-[#080a14] pb-24 font-sans relative overflow-x-hidden">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-2xl">
        <div className="max-w-lg mx-auto py-4 px-4 flex items-center justify-between">
            <button onClick={() => router.back()} className="text-white/70 hover:text-white transition">
                <FiChevronLeft size={24} />
            </button>
          <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 drop-shadow-lg">
            প্যাকেজ ডিটেইলস
          </h1>
          <div className="w-6"></div> {/* Spacer for alignment */}
        </div>
      </header>

      <div className="relative z-10 px-5 mt-6 space-y-6">
        
        {/* MAIN IMAGE & TITLE SECTION */}
        <div className="relative bg-[#0f111a] rounded-[30px] p-6 text-center border border-white/5 shadow-2xl overflow-hidden group">
             {/* Background Glow */}
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-cyan-500/20 blur-[60px] rounded-full"></div>
             
             <div className="relative z-10 flex flex-col items-center">
                <div className="relative w-32 h-32 rounded-full border-4 border-[#1a1d2d] p-1 shadow-[0_0_30px_rgba(34,211,238,0.2)] mb-4">
                    <Image
                        src={pkg?.image || "https://i.ibb.co/Tq0Qp57T/Gemini-Generated-Image-mj5urmj5urmj5urm.png"}
                        alt={pkg?.name}
                        fill
                        className="object-cover rounded-full"
                    />
                </div>
                
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full uppercase tracking-widest mb-3 border border-cyan-500/20">
                     <BiSolidOffer size={14} /> Premium Plan
                </div>

                <h2 className="text-2xl font-black text-white leading-tight mb-2">
                    {pkg?.name}
                </h2>
                <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-orange-500 drop-shadow-sm">
                    {pkg?.amount} ৳
                </h3>
             </div>
        </div>

        {/* DETAILED STATS GRID */}
        <div className="grid grid-cols-2 gap-4">
            {/* Daily Income */}
            <div className="bg-[#1a1d2d] rounded-2xl p-4 border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-blue-500/10 rounded-bl-full"></div>
                <div className="flex items-start justify-between mb-2">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                        <FiZap size={20} />
                    </div>
                </div>
                <p className="text-gray-400 text-xs font-bold uppercase">দৈনিক আয়</p>
                <p className="text-xl font-bold text-blue-100 mt-1">{pkg?.dailyIncome} ৳</p>
            </div>

            {/* Validity */}
            <div className="bg-[#1a1d2d] rounded-2xl p-4 border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-purple-500/10 rounded-bl-full"></div>
                <div className="flex items-start justify-between mb-2">
                    <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                        <FiClock size={20} />
                    </div>
                </div>
                <p className="text-gray-400 text-xs font-bold uppercase">মেয়াদ</p>
                <p className="text-xl font-bold text-purple-100 mt-1">{pkg?.validDays} দিন</p>
            </div>
        </div>

        {/* TOTAL INCOME HIGHLIGHT CARD */}
        <div className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-500/30 rounded-2xl p-5 flex items-center justify-between">
            <div>
                <p className="text-green-400 text-xs font-bold uppercase mb-1 flex items-center gap-1">
                   <FiTrendingUp /> মোট লাভ (ROI)
                </p>
                <p className="text-2xl font-black text-white">
                    {pkg?.totalIncome} ৳
                </p>
            </div>
            <div className="text-right">
                <p className="text-xs text-gray-400">নেট প্রফিট</p>
                <p className="text-lg font-bold text-emerald-300">
                    +{pkg?.totalIncome - pkg?.amount} ৳
                </p>
            </div>
        </div>

        {/* DETAILS LIST / DESCRIPTION */}
        <div className="bg-[#0f111a] rounded-2xl p-5 border border-white/5 space-y-3">
            <h4 className="text-white font-bold text-sm border-b border-white/10 pb-2 mb-2 flex items-center gap-2">
                <FiInfo className="text-cyan-400"/> বিস্তারিত তথ্য
            </h4>
            
            <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">প্যাকেজের মূল্য</span>
                <span className="text-white font-bold">{pkg?.amount} টাকা</span>
            </div>
            <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">প্রতিদিন</span>
                <span className="text-white font-bold">{pkg?.dailyIncome} টাকা</span>
            </div>
            <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">মোট দিন</span>
                <span className="text-white font-bold">{pkg?.validDays} দিন</span>
            </div>
            <div className="border-t border-dashed border-white/10 my-2"></div>
            <div className="flex justify-between items-center text-sm">
                <span className="text-gray-300 font-bold">সর্বমোট রিটার্ন</span>
                <span className="text-green-400 font-black">{pkg?.totalIncome} টাকা</span>
            </div>
        </div>

        {/* TERMS TEXT */}
        <div className="flex gap-2 items-start bg-yellow-500/5 p-3 rounded-xl border border-yellow-500/10">
            <FiCheckCircle className="text-yellow-500 mt-0.5 shrink-0" />
            <p className="text-[11px] text-gray-400 leading-relaxed">
                প্যাকেজটি কেনার ২৪ ঘন্টার মধ্যে আপনার প্রথম ইনকাম ওয়ালেটে যুক্ত হবে। মেয়াদের পুরো সময় জুড়ে প্রতিদিন অটোমেটিক ইনকাম জমা হবে।
            </p>
        </div>

      </div>

      {/* BOTTOM FLOATING ACTION BUTTON */}
      <div className=" max-w-lg mx-auto p-4  bg-gradient-to-t from-[#080a14] via-[#080a14] to-transparent z-40">
        <button
          onClick={handlePurchase}
          className="relative w-full group overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 p-[1px] shadow-[0_0_20px_rgba(192,38,211,0.5)] hover:shadow-[0_0_40px_rgba(192,38,211,0.7)] transition-all duration-300 transform active:scale-95"
        >
          <div className="relative h-full w-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 rounded-xl flex items-center justify-center py-4 transition-all group-hover:bg-opacity-90">
            <span className="font-bold text-white text-lg tracking-wide flex items-center gap-2">
              <FiShoppingCart className="animate-bounce" /> নিশ্চিত করুন - {pkg.amount}৳
            </span>
          </div>
          {/* Shine Animation */}
          <div className="absolute top-0 -left-[100%] h-full w-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-all duration-700 group-hover:left-[100%]"></div>
        </button>
      </div>

    </div>
  );
}