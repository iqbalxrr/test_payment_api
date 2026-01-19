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
      background: "#1a1d2d",
      color: "#fff",
      showCancelButton: true,
      confirmButtonColor: "#d946ef", // fuchsia-500
      cancelButtonColor: "#d33",
      confirmButtonText: "হ্যাঁ, কিনুন!",
      cancelButtonText: "না",
    });

    if (!result.isConfirmed) return;

    purchaseMutation.mutate(pkg._id);
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-[#080a14] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (isError || !pkg) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-[#080a14] flex flex-col items-center justify-center text-white">
        <p>প্যাকেজ পাওয়া যায়নি</p>
        <button onClick={() => router.back()} className="mt-4 text-cyan-400">
          ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-[#080a14] pb-24 font-sans relative overflow-x-hidden">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-2xl">
        <div className="max-w-lg mx-auto py-4 px-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-white/70 hover:text-white transition"
          >
            <FiChevronLeft size={24} />
          </button>
          <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400 drop-shadow-lg">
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
            <FiInfo className="text-cyan-400" /> বিস্তারিত তথ্য
          </h4>

          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">প্যাকেজের মূল্য</span>
            <span className="text-white font-bold">{pkg?.amount} টাকা</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">প্রতিদিন</span>
            <span className="text-white font-bold">
              {pkg?.dailyIncome} টাকা
            </span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">মোট দিন</span>
            <span className="text-white font-bold">{pkg?.validDays} দিন</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">রিটার্নের হার</span>
            <span className="text-white font-bold">{pkg?.returnRate ? `${pkg?.returnRate}%` : "N/A"}</span>
          </div>
          <div className="border-t border-dashed border-white/10 my-2"></div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-300 font-bold">সর্বমোট রিটার্ন</span>
            <span className="text-green-400 font-black">
              {pkg?.totalIncome} টাকা
            </span>
          </div>
        </div>

        {/* TERMS TEXT */}
        <div className="flex gap-2 items-start bg-yellow-500/7 p-3 rounded-xl border border-yellow-500/30">
          <FiCheckCircle className="text-yellow-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-yellow-100 leading-relaxed">
            এই প্যাকেজটি আপনি{" "}
            <span className="font-semibold text-pink-500">
              একাধিকবার কিনতে পারবেন
            </span>
            । প্রতিবার নতুন করে প্যাকেজ কিনলে তা আলাদা হিসেবে গণ্য হবে এবং
            প্রত্যেকটি প্যাকেজ থেকে আলাদাভাবে ইনকাম পাবেন।
            <br />
            <span className="text-gray-300">
              প্যাকেজটি কেনার ২৪ ঘন্টার মধ্যে আপনার প্রথম ইনকাম ওয়ালেটে যুক্ত
              হবে। মেয়াদের পুরো সময় জুড়ে প্রতিদিন অটোমেটিক ইনকাম জমা হবে।
            </span>
          </p>
        </div>
      </div>

      {/* BOTTOM FLOATING ACTION BUTTON */}
      <div className=" max-w-lg mx-auto p-4  bg-gradient-to-t from-[#080a14] via-[#080a14] to-transparent z-40">
        <button
          onClick={handlePurchase}
          disabled={purchaseMutation.isPending}
          className="relative w-full group overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 p-[1px] shadow-[0_0_20px_rgba(192,38,211,0.5)] hover:shadow-[0_0_40px_rgba(192,38,211,0.7)] transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
        >
          <div className="relative h-full w-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 rounded-xl flex items-center justify-center py-4 transition-all group-hover:bg-opacity-90">
            <span className="font-bold text-white text-lg tracking-wide flex items-center gap-2">
              {purchaseMutation.isPending ? (
                <>
                  <FiClock className="animate-spin" /> প্রসেসিং...
                </>
              ) : (
                <>
                  <FiShoppingCart className="animate-bounce" /> নিশ্চিত করুন -{" "}
                  {pkg.amount}৳
                </>
              )}
            </span>
          </div>
          {/* Shine Animation */}
          <div className="absolute top-0 -left-[100%] h-full w-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-all duration-700 group-hover:left-[100%]"></div>
        </button>
      </div>
    </div>
  );
}
