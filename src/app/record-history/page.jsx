"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  FiArrowDownLeft,
  FiArrowUpRight,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiFileText,
  FiList,
  FiGift,
  FiStar,
  FiCalendar,
  FiLoader,
} from "react-icons/fi";
import api from "@/lib/axios";

// Fetcher functions
const fetchDepositHistory = async () => {
  const response = await api.get("/deposit/history");
  return response.data;
};

const fetchWithdrawHistory = async () => {
  const response = await api.get("/withdraw/history");
  return response.data;
};

const fetchOtherHistory = async () => {
  const response = await api.get("/other-history");
  return response.data;
};

export default function RecordHistory() {
  const [activeTab, setActiveTab] = useState("deposit");

  // TanStack Query replacement for SWR
  const { data: depData, isLoading: depLoading } = useQuery({
    queryKey: ["depositHistory"],
    queryFn: fetchDepositHistory,
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  const { data: withData, isLoading: withLoading } = useQuery({
    queryKey: ["withdrawHistory"],
    queryFn: fetchWithdrawHistory,
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  const { data: otherData, isLoading: otherLoading } = useQuery({
    queryKey: ["otherHistory"],
    queryFn: fetchOtherHistory,
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  const loading = depLoading || withLoading || otherLoading;
  const depositList = depData?.list || [];
  const withdrawList = withData?.list || [];
  const otherList = otherData?.list || [];

  const StatusBadge = ({ status }) => {
    let styles = "";
    let icon = null;
    let label = "";

    switch (status) {
      case "approved":
        styles = "bg-gradient-to-r from-emerald-500 to-teal-500 text-white";
        icon = <FiCheckCircle size={11} />;
        label = "সফল";
        break;
      case "rejected":
        styles = "bg-gradient-to-r from-rose-500 to-pink-500 text-white";
        icon = <FiXCircle size={11} />;
        label = "বাতিল";
        break;
      default:
        styles = "bg-gradient-to-r from-amber-400 to-orange-400 text-white";
        icon = <FiClock size={11} className="animate-pulse" />;
        label = "অপেক্ষমান";
        break;
    }

    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider shadow-md ${styles}`}
      >
        {icon} {label}
      </span>
    );
  };

  const renderList = (inputList, type) => {
    let list = inputList;

    // Filter out ONLY admin deductions (allow admin add) & HIDE level1-milestone
    if (type === "other") {
      list = list.filter((item) => {
        // If it's an admin adjustment, only show if amount > 0 (Added by admin)
        if (item.admin_adjustment !== undefined) {
            return item.admin_adjustment > 0;
        }
        // HIDE level1 milestone bonus from history
        if (item.level1_milestone_bonus) {
          return false;
        }
        return true; 
      });
    }

    if (list.length === 0)
      return (
        <div className="flex flex-col items-center justify-center py-16 text-white/70">
          <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-sm flex items-center justify-center mb-4 shadow-2xl border border-white/20">
            <FiFileText size={40} className="text-white/50" />
          </div>
          <p className="text-sm font-bold">কোনো রেকর্ড পাওয়া যায়নি!</p>
        </div>
      );

    return list.map((item, i) => {
      let transactionName = item.method || "অন্যান্য লেনদেন";
      let amountValue = item.amount || 0;
      let iconStyles = "bg-gradient-to-br from-orange-400 to-orange-600";
      let iconComponent = <FiList size={18} />;

      if (type === "other") {
        if (item.register_bonus) {
          transactionName = "রেজিস্ট্রেশন বোনাস";
          amountValue = item.register_bonus;
          iconStyles = "bg-gradient-to-br from-lime-400 to-green-600";
          iconComponent = <FiGift size={18} />;
        } else if (item.checkin_bonus || item.type === "daily_checkin") {
          transactionName = "দৈনিক চেক-ইন বোনাস";
          amountValue = item.checkin_bonus || item.amount;
          iconStyles = "bg-gradient-to-br from-pink-400 to-rose-600";
          iconComponent = <FiCheckCircle size={18} />;
        } else if (item.level1_milestone_bonus) {
          transactionName = "লেভেল ১ মাইলস্টোন বোনাস";
          amountValue = item.level1_milestone_bonus;
          iconStyles = "bg-gradient-to-br from-yellow-400 to-amber-600";
          iconComponent = <FiStar size={18} />;
        } else if (item.daily_income) {
          transactionName = `${item.packageName || "প্যাকেজ"} - দৈনিক আয়`;
          amountValue = item.daily_income;
          iconStyles = "bg-gradient-to-br from-emerald-400 to-teal-600";
          iconComponent = <FiArrowDownLeft size={18} />;
        }
        else if (item.admin_adjustment !== undefined) {
          amountValue = item.admin_adjustment;
          if (amountValue > 0) {
            transactionName = "অ্যাডমিন কর্তৃক যোগ";
            iconStyles = "bg-gradient-to-br from-cyan-400 to-blue-600";
            iconComponent = <FiArrowDownLeft size={18} />;
          } else {
            transactionName = "অ্যাডমিন কর্তৃক কর্তন";
            iconStyles = "bg-gradient-to-br from-red-400 to-rose-600";
            iconComponent = <FiArrowUpRight size={18} />;
          }
        }
      }

      const displayAmount =
        type === "other" ? Math.abs(amountValue) : item.amount;

      return (
        <div
          key={i}
          className="group relative mb-3"
        >
          {/* Diagonal Cut Card with Overlapping Elements */}
          <div className="relative">
            {/* Main Card Body */}
            <div className="relative bg-white/95 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-500 overflow-hidden group-hover:scale-[1.01]">
              {/* Diagonal Gradient Background */}
              <div className={`absolute inset-0 opacity-10 ${
                type === "deposit"
                  ? "bg-gradient-to-br from-blue-500 via-blue-400 to-transparent"
                  : type === "withdraw"
                  ? "bg-gradient-to-br from-rose-500 via-rose-400 to-transparent"
                  : "bg-gradient-to-br from-purple-500 via-purple-400 to-transparent"
              }`}></div>

              {/* Diagonal Stripe */}
              <div className={`absolute top-0 right-0 w-24 h-full transform skew-x-[-15deg] translate-x-8 opacity-5 ${
                type === "deposit"
                  ? "bg-blue-500"
                  : type === "withdraw"
                  ? "bg-rose-500"
                  : "bg-purple-500"
              }`}></div>

              <div className="relative p-3">
                <div className="flex items-center justify-between mb-2">
                  {/* Transaction Name with Icon */}
                  <div className="flex items-center gap-2.5 flex-1">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md transform group-hover:rotate-12 transition-transform duration-300 ${
                      type === "deposit"
                        ? "bg-gradient-to-br from-blue-500 to-blue-700"
                        : type === "withdraw"
                        ? "bg-gradient-to-br from-rose-500 to-rose-700"
                        : iconStyles
                    }`}>
                      {type === "deposit" ? (
                        <FiArrowDownLeft size={16} strokeWidth={2.5} />
                      ) : type === "withdraw" ? (
                        <FiArrowUpRight size={16} strokeWidth={2.5} />
                      ) : (
                        iconComponent
                      )}
                    </div>
                    <div>
                      <h3 className="text-slate-800 font-bold text-[13px] leading-tight">
                        {transactionName}
                      </h3>
                      <div className="flex items-center gap-1.5 text-slate-400 text-[9px] font-medium mt-0.5">
                        <FiCalendar size={8} />
                        <span>
                          {new Date(item.createdAt).toLocaleDateString("en-IN", { 
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(item.createdAt).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Amount and Status Row */}
                <div className="flex items-center justify-between">
                  <div className={`text-lg font-black tracking-tight ${
                    type === "deposit"
                      ? "text-blue-600"
                      : type === "withdraw"
                      ? "text-rose-600"
                      : "text-slate-700"
                  }`}>
                    ৳{displayAmount.toLocaleString("en-IN")}
                  </div>
                  {(type === "deposit" || type === "withdraw") && (
                    <StatusBadge status={item.status} />
                  )}
                </div>
              </div>
            </div>

            {/* Floating Decorative Circle */}
            <div className={`absolute -top-1 -right-1 w-12 h-12 rounded-full blur-xl opacity-20 group-hover:opacity-30 transition-opacity ${
              type === "deposit"
                ? "bg-blue-400"
                : type === "withdraw"
                ? "bg-rose-400"
                : "bg-purple-400"
            }`}></div>

            {/* Bottom Accent Line */}
            <div className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-full transform translate-y-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 ${
              type === "deposit"
                ? "bg-gradient-to-r from-transparent via-blue-500 to-transparent"
                : type === "withdraw"
                ? "bg-gradient-to-r from-transparent via-rose-500 to-transparent"
                : "bg-gradient-to-r from-transparent via-purple-500 to-transparent"
            }`}></div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto font-sans relative overflow-hidden bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
      <div className="relative z-10 min-h-screen pb-24">
        {/* Header */}
        <header className="pt-10 pb-6 text-center px-5">
          <h1 className="text-sm font-black text-white tracking-tight drop-shadow-lg mb-6">
            রেকর্ড ইতিহাস
          </h1>

          {/* Unique Vertical Tab Stack */}
          <div className="flex gap-2 justify-center">
            {[
              { key: "deposit", label: "জমা", icon: FiArrowDownLeft, gradient: "from-blue-500 to-blue-700" },
              { key: "withdraw", label: "উত্তোলন", icon: FiArrowUpRight, gradient: "from-rose-500 to-rose-700" },
              { key: "other", label: "অন্যান্য", icon: FiList, gradient: "from-purple-500 to-purple-700" },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 relative overflow-hidden rounded-2xl transition-all duration-300 ${
                    isActive
                      ? "shadow-xl scale-105"
                      : "shadow-md hover:shadow-lg opacity-80 hover:opacity-100"
                  }`}
                >
                  {/* Gradient Background */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${tab.gradient} ${
                    isActive ? "opacity-100" : "opacity-60"
                  } transition-opacity`}></div>
                  
                  {/* Content */}
                  <div className="relative px-3 py-2.5 flex flex-col items-center gap-1">
                    {/* <Icon size={18} className={`text-white ${isActive ? "animate-pulse" : ""}`} /> */}
                    <span className="text-white text-[10px] font-bold uppercase tracking-wide">
                      {tab.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </header>

        {/* Content */}
        <div className="px-5 pt-6">
          <div className="min-h-[400px]">
            {loading ? (
              <div className="">
                <div className="text-center py-20 px-6">
                              <FiLoader size={32} className="animate-spin mx-auto text-orange-500 opacity-50 mb-4" />
                              <p className="text-xs font-bold text-slate-500">ডাটা লোড হচ্ছে...</p>
                            </div>
              </div>
            ) : (
              renderList(
                activeTab === "deposit"
                  ? depositList
                  : activeTab === "withdraw"
                  ? withdrawList
                  : otherList,
                activeTab
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
