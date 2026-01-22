"use client";

import { useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  FiShoppingCart,
  FiClock,
  FiChevronLeft,
  FiTrendingUp,
  FiDollarSign,
  FiCalendar,
  FiPercent,
} from "react-icons/fi";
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
        queryClient.invalidateQueries(["myOrders"]); 
        router.push("/my-order");
      } else {
        Toast.fire({ icon: "error", title: data.error || "সমস্যা হয়েছে!" });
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

  const handlePurchase = async () => {
    if (!user) {
      router.push("/signin");
      return;
    }

    if (!pkg) return;

    const result = await Swal.fire({
      title: "আপনি কি নিশ্চিত?",
      text: `${pkg.amount} টাকা দিয়ে প্যাকেজটি কিনতে চান?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "হ্যাঁ, কিনুন!",
      cancelButtonText: "না",
      confirmButtonColor: "#ec4899",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    purchaseMutation.mutate(pkg._id);
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-gradient-to-br from-pink-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-500 border-t-transparent"></div>
      </div>
    );
  }

  if (isError || !pkg) {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-gradient-to-br from-pink-50 to-blue-50 flex flex-col items-center justify-center text-slate-800 p-6">
        <p className="text-lg font-bold mb-4">প্যাকেজ পাওয়া যায়নি</p>
        <button 
          onClick={() => router.back()} 
          className="px-6 py-3 bg-pink-500 text-white rounded-2xl font-bold hover:bg-pink-600 transition"
        >
          ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 pb-32 font-sans relative overflow-x-hidden">
      {/* HEADER */}
      <header className="">
        <div className="max-w-lg mx-auto py-4 px-5 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition"
          >
            <FiChevronLeft size={20} className="text-slate-700" />
          </button>
          <h1 className="text-sm font-black text-slate-800">
            প্যাকেজ বিস্তারিত
          </h1>
          <div className="w-10"></div>
        </div>
      </header>

      <div className="px-5 mt-3 space-y-5">
        {/* HERO IMAGE */}
        <div className="relative rounded overflow-hidden shadow-2xl">
          <div className="relative w-full h-62">
            <Image
              src={pkg?.image || "/prosesor2.jpeg"}
              alt={pkg?.name}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          </div>
          
          {/* Badge */}
          <div className="absolute top-4 right-4 bg-lime-400 text-slate-900 px-4 py-2 rounded-full text-xs font-black shadow-xl flex items-center gap-1">
            <FiCalendar size={14} />
            {pkg?.validDays} দিন
          </div>

          {/* Title Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h2 className="text-3xl font-black text-white drop-shadow-2xl mb-2">
              {pkg?.name}
            </h2>
            <div className="flex items-baseline gap-2">
              <span className="text-sm text-white/80 font-medium">মূল্য</span>
              <span className="text-4xl font-black text-white drop-shadow-xl">
                ৳{pkg?.amount}
              </span>
            </div>
          </div>
        </div>

        {/* STATS - Simple List Style */}
        <div className="space-y-3">
          {/* Daily Income */}
          <div className="flex items-center justify-between py-4 px-5 bg-gradient-to-r from-pink-500 to-rose-600 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <FiDollarSign size={20} className="text-white" />
              </div>
              <span className="text-white/90 text-sm font-medium">দৈনিক আয়</span>
            </div>
            <span className="text-2xl font-black text-white">৳{pkg?.dailyIncome}</span>
          </div>

          {/* Return Rate */}
          <div className="flex items-center justify-between py-4 px-5 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <FiPercent size={20} className="text-white" />
              </div>
              <span className="text-white/90 text-sm font-medium">রিটার্ন রেট</span>
            </div>
            <span className="text-2xl font-black text-white">
              {pkg?.returnRate ? `${pkg?.returnRate}%` : "N/A"}
            </span>
          </div>

          {/* Total Income */}
          <div className="flex items-center justify-between py-4 px-5 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <FiTrendingUp size={20} className="text-white" />
              </div>
              <span className="text-white/90 text-sm font-medium">মোট লাভ</span>
            </div>
            <span className="text-2xl font-black text-white">৳{pkg?.totalIncome}</span>
          </div>

          {/* Net Profit */}
          <div className="flex items-center justify-between py-4 px-5 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <FiTrendingUp size={20} className="text-white" />
              </div>
              <span className="text-white/90 text-sm font-medium">নেট প্রফিট</span>
            </div>
            <span className="text-2xl font-black text-lime-300">
              +৳{pkg?.totalIncome - pkg?.amount}
            </span>
          </div>
        </div>

        {/* INFO BOX */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-white/50">
          <div className="flex gap-3">
            <p className="text-sm text-slate-700 leading-relaxed">
              <span className="text-pink-500 font-black"> এই প্যাকেজটি আপনি একাধিকবার কিনতে পারবেন।</span>
               প্রতিটি প্যাকেজ আলাদা হিসেবে গণ্য হবে এবং ইনকাম প্রদান করবে। ইনকাম অটোমেটিক আপনার ওয়ালেটে জমা হবে।
            </p>
          </div>
        </div>
      </div>

      {/* PURCHASE BUTTON */}
      <div className="max-w-lg mx-auto px-5 pt-5">
        <button
          onClick={handlePurchase}
          disabled={purchaseMutation.isPending}
          className="relative w-full py-4 bg-orange-500 hover:bg-orange-600 rounded-xl  text-white  font-black text-base transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group"
        >
          
          <div className="relative flex items-center justify-center gap-3">
            {purchaseMutation.isPending ? (
              <>
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="tracking-wide">প্রসেসিং হচ্ছে...</span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <FiShoppingCart size={20} />
                  </div>
                  <span className="tracking-wide">এখনই কিনুন</span>
                </div>
                <div className="h-8 w-px bg-white/30"></div>
                <span className="text-2xl font-black">৳{pkg.amount}</span>
              </>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}
