"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";

// Fetcher function using Axios
const fetchPackages = async () => {
  const response = await api.get("/packages/list");
  return response.data;
};

export default function ProductsClient({ hideHeader = false }) {
  const router = useRouter();

  // TanStack Query replacement for SWR
  const { data, isLoading } = useQuery({
    queryKey: ["packages"],
    queryFn: fetchPackages,
    staleTime: 0, // Always fetch fresh data
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const packages = data?.packages || [];

  const handlePurchase = (id) => {
    router.push(`/packages/${id}`);
  };

  return (
    <div className={`max-w-lg mx-auto pb-24  relative overflow-x-hidden`}>
      {/* HEADER */}
      
        <header className="">
          <div className=" px-4 pt-3 text-center  ">
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
             পণ্য
            </h1>
          </div>
        </header>
     

      <div className="relative z-10 max-w-lg mx-auto p-4 mt-2">
        {isLoading ? (
          // Skeleton Loader
          <div className="grid grid-cols-2 gap-2">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-2xl bg-slate-50 border border-gray-100 animate-pulse h-64"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {packages.map((pkg) => (
              <div
                key={pkg._id}
                className="group relative rounded-2xl transition-all duration-300 hover:shadow-2xl bg-white shadow-lg border border-gray-100 overflow-hidden"
              >
                {/* Image Section with Badge */}
                <div className="relative w-full h-36 bg-gradient-to-br from-blue-100 to-slate-100">
                  <Image
                    src={pkg?.image || "/prosesor2.jpeg"}
                    alt={pkg.name}
                    fill
                    className="object-cover"
                  />
                  {/* Badge */}
                  <div className="absolute top-2 right-2 bg-lime-400 text-slate-800 px-3 py-1 rounded-full text-[10px] font-black shadow-lg">
                   {pkg?.validDays} দিন
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-3 bg-white">
                  {/* Package Name */}
                  <h3 className="text-sm font-black text-slate-800 mb-3 tracking-tight">
                    {pkg.name}
                  </h3>

                  {/* Stats */}
                  <div className="space-y-0 mb-2">
                    {/* Return Rate */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-medium">রিটার্ন রেট</span>
                      <span className="text-base font-black text-pink-500">
                        {pkg?.returnRate ? `${pkg.returnRate}%` : "0%"}
                      </span>
                    </div>

                    {/* Daily Income Amount */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-medium">দৈনিক লাভ</span>
                      <span className="text-sm font-black text-slate-700">
                        ৳{pkg?.dailyIncome?.toLocaleString("en-IN") || "0"}
                      </span>
                    </div>

                    {/* Total Income */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-medium">মোট লাভ</span>
                      <span className="text-sm font-black text-slate-700">
                        ৳{pkg?.totalIncome?.toLocaleString("en-IN") || "0"}
                      </span>
                    </div>
                  </div>

                  {/* Price and Button */}
                  <div className="flex  items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                      <p className="text-[9px] text-slate-400 font-medium mb-0.5">মূল্য</p>
                      <h2 className="text-[16px] font-black text-pink-500 tracking-tight">
                        ৳{pkg.amount}
                      </h2>
                    </div>
                    <button
                      onClick={() => handlePurchase(pkg._id)}
                      className=" text-[14px] px-4 py-1 rounded-lg bg-pink-500 text-white flex items-center justify-center  hover:bg-pink-600 transition-all active:scale-95 group-hover:scale-110"
                    >
                       ক্রয়
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}