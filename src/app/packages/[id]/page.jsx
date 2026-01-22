"use client";

import { useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  FiShoppingCart,
  FiZap,
  FiClock,
  FiTrendingUp,
  FiCheckCircle,
  FiInfo,
  FiChevronLeft,
} from "react-icons/fi";
import { BiSolidOffer } from "react-icons/bi";
import Swal from "sweetalert2";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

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

// Fetcher
const fetchPackageDetails = async (id) => {
  const response = await api.get(`/packages/${id}`);
  return response.data?.package || response.data;
};

// Mutation for purchase
const purchasePackage = async (packageId) => {
  const response = await api.post("/packages/purchase", { packageId });
  return response.data;
};

export default function PackageDetailsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = useParams();
  const queryClient = useQueryClient();

  // Query for package details
  const {
    data: pkg,
    isLoading: loading,
    isError,
  } = useQuery({
    queryKey: ["package", id],
    queryFn: () => fetchPackageDetails(id),
    enabled: !!id,
    retry: false,
  });

  // Mutation for purchase
  const purchaseMutation = useMutation({
    mutationFn: purchasePackage,
    onSuccess: (data) => {
      if (data.action === "REDIRECTION") {
        router.push(data.url);
        return;
      }

      if (data.ok) {
        Toast.fire({ icon: "success", title: "সফলভাবে কেনা হয়েছে!" });
        // Invalidate queries if needed, e.g., user balance, my orders
        queryClient.invalidateQueries(["myOrders"]); 
        router.push("/my-order");
      } else {
        Toast.fire({ icon: "error", title: data.error || "সমস্যা হয়েছে!" });
      }
    },
    onError: (error) => {
      console.error(error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "সার্ভার কানেকশন এরর!";
      Toast.fire({ icon: "error", title: errorMessage });
    },
  });

  // কেনা ফাংশন
  const handlePurchase = async () => {
    if (!user) {
      router.push("/signin");
      return;
    }

    if (!pkg) return;

    // কনফার্মেশন অ্যালার্ট
    const result = await Swal.fire({
      title: "আপনি কি নিশ্চিত?",
      text: `${pkg.amount} টাকা দিয়ে প্যাকেজটি কিনতে চান?`,
      icon: "question",
      confirmButtonText: "হ্যাঁ, কিনুন!",
      cancelButtonText: "না",
      customClass: {
        container: 'my-swal',
      }
    });

    if (!result.isConfirmed) return;

    purchaseMutation.mutate(pkg._id);
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4A90E2]"></div>
      </div>
    );
  }

  if (isError || !pkg) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-white flex flex-col items-center justify-center text-slate-800">
        <p>প্যাকেজ পাওয়া যায়নি</p>
        <button onClick={() => router.back()} className="mt-4 text-[#4A90E2] font-black underline">
          ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-white pb-32 font-sans relative overflow-x-hidden">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm transition-all duration-300">
        <div className="max-w-lg mx-auto py-3 px-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-slate-400 hover:text-slate-800 transition"
          >
            <FiChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-black text-slate-800 tracking-tight">
            প্যাকেজ তথ্য
          </h1>
          <div className="w-6"></div> {/* Spacer for alignment */}
        </div>
      </header>

      <div className="relative z-10 px-5 mt-6 space-y-6">
        {/* MAIN IMAGE & TITLE SECTION */}
        <div className="relative rounded-[30px] overflow-hidden border border-white/5 shadow-2xl">
          {/* Full Card Background Image */}
          <div className="relative w-full  h-64">
            <Image
              src={
                pkg?.image ||
                "https://i.ibb.co/Tq0Qp57T/Gemini-Generated-Image-mj5urmj5urmj5urm.png"
              }
              alt={pkg?.name}
              fill
              className="object-cover"
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/10 w-full h-full"></div>
          </div>

          {/* TEXT OVER IMAGE */}
          <div className="absolute inset-0 flex flex-col items-center justify-end px-4 py-4 text-center">
            {/* Tag */}
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 bg-black/40 px-3 py-1 rounded-full uppercase tracking-widest border border-cyan-500/20 backdrop-blur-sm">
              <BiSolidOffer size={14} /> Premium Plan
            </div>

            {/* Package Name */}
            <h2 className="text-3xl font-black text-white mt-3 drop-shadow-xl">
              {pkg?.name}
            </h2>

            {/* Price */}
            <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-yellow-400 drop-shadow-xl mt-2">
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
            <p className="text-gray-400 text-xs font-bold uppercase">
              দৈনিক আয়
            </p>
            <p className="text-xl font-bold text-blue-100 mt-1">
              {pkg?.dailyIncome} ৳
            </p>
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
            <p className="text-xl font-bold text-purple-100 mt-1">
              {pkg?.validDays} দিন
            </p>
          </div>


          {/* Return Rate */}
          <div className="bg-[#1a1d2d] rounded-2xl p-4 border border-white/5 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-12 h-12 bg-yellow-500/10 rounded-bl-full"></div>
             <div className="flex items-start justify-between mb-2">
               <div className="p-2 rounded-lg bg-yellow-500/20 text-yellow-400">
                 <FiTrendingUp size={20} />
               </div>
             </div>
             <p className="text-gray-400 text-xs font-bold uppercase">রিটার্নের হার</p>
             <p className="text-xl font-bold text-yellow-100 mt-1">
               {pkg?.returnRate ? `${pkg?.returnRate}%` : "N/A"}
             </p>
           </div>
        </div>

        {/* TOTAL INCOME HIGHLIGHT CARD */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-6 flex items-center justify-between shadow-xl shadow-blue-50">
          <div>
            <p className="text-[9px] font-black uppercase tracking-widest text-[#4A90E2] mb-1 flex items-center gap-1">
              <FiTrendingUp /> মোট লাভ (ROI)
            </p>
            <h3 className="text-4xl font-black text-[#4A90E2] tracking-tighter">
              <span className="text-base mr-1">৳</span>{pkg?.amount}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">নেট প্রফিট</p>
            <p className="text-lg font-black text-green-500 tracking-tight">
              +৳{pkg?.totalIncome - pkg?.amount}
            </p>
          </div>
        </div>

        {/* DETAILS LIST / DESCRIPTION */}
        <div className="bg-white rounded-4xl p-6 border border-gray-100 shadow-lg shadow-gray-100/50 space-y-4">
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest border-b border-slate-50 pb-4 mb-2 flex items-center gap-2">
            <FiInfo className="text-[#4A90E2]" /> বিস্তারিত তথ্য
          </h4>

          <div className="flex justify-between items-center text-xs font-black">
            <span className="text-slate-400 uppercase tracking-widest">প্যাকেজের মূল্য</span>
            <span className="text-slate-800">৳{pkg?.amount}</span>
          </div>
          <div className="flex justify-between items-center text-xs font-black">
            <span className="text-slate-400 uppercase tracking-widest">দৈনিক আয়</span>
            <span className="text-slate-800">৳{pkg?.dailyIncome}</span>
          </div>
          <div className="flex justify-between items-center text-xs font-black">
            <span className="text-slate-400 uppercase tracking-widest">মেয়াদকাল</span>
            <span className="text-slate-800">{pkg?.validDays} দিন</span>
          </div>
          <div className="flex justify-between items-center text-xs font-black">
            <span className="text-slate-400 uppercase tracking-widest">রিটার্ন রেট</span>
            <span className="text-slate-800">{pkg?.returnRate ? `${pkg?.returnRate}%` : "N/A"}</span>
          </div>
          <div className="border-t border-dashed border-gray-100 my-4"></div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-black text-slate-800 uppercase tracking-widest">সর্বমোট রিটার্ন</span>
            <span className="text-green-500 font-black text-xl tracking-tighter">
              ৳{pkg?.totalIncome}
            </span>
          </div>
        </div>

        {/* TERMS TEXT */}
        <div className="flex gap-4 items-start bg-blue-50/30 p-5 rounded-2xl border border-blue-100">
          <FiCheckCircle className="text-[#4A90E2] mt-1 shrink-0" size={18} />
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
            এই প্যাকেজটি আপনি একাধিকবার কিনতে পারবেন। প্রতিটি প্যাকেজ আলাদা হিসেবে গণ্য হবে এবং ইনকাম প্রদান করবে। ইনকাম অটোমেটিক আপনার ওয়ালেটে জমা হবে।
          </p>
        </div>
      </div>

      {/* BOTTOM FLOATING ACTION BUTTON */}
      <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto p-5 bg-white/80 backdrop-blur-xl border-t border-gray-100 z-50">
        <button
          onClick={handlePurchase}
          disabled={purchaseMutation.isPending}
          className="w-full py-5 bg-linear-to-br from-[#4A90E2] to-[#2C3E50] text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-blue-100 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {purchaseMutation.isPending ? (
            <>
              <FiClock className="animate-spin" size={18} /> প্রসেসিং...
            </>
          ) : (
            <>
              <FiShoppingCart size={18} /> নিশ্চিত করুন - ৳{pkg.amount}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
