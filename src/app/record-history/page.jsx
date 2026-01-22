"use client";

import { useQuery } from "@tanstack/react-query";
import DotsLoader from "@/components/Loader";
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
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });

  const { data: withData, isLoading: withLoading } = useQuery({
    queryKey: ["withdrawHistory"],
    queryFn: fetchWithdrawHistory,
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });

  const { data: otherData, isLoading: otherLoading } = useQuery({
    queryKey: ["otherHistory"],
    queryFn: fetchOtherHistory,
    refetchInterval: 60000,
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
        styles = "bg-green-50 text-green-600 border-green-100";
        icon = <FiCheckCircle size={10} />;
        label = "সফল";
        break;
      case "rejected":
        styles = "bg-pink-50 text-pink-600 border-pink-100";
        icon = <FiXCircle size={10} />;
        label = "বাতিল";
        break;
      default:
        styles = "bg-blue-50 text-[#4A90E2] border-blue-100";
        icon = <FiClock size={10} className="animate-pulse" />;
        label = "অপেক্ষমান";
        break;
    }

    return (
      <span
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles} shadow-sm`}
      >
        {icon} {label}
      </span>
    );
  };

  const renderList = (list, type) => {
    if (list.length === 0)
      return (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 opacity-60">
          <FiFileText size={40} className="mb-2" />
          <p className="text-sm">কোনো রেকর্ড পাওয়া যায়নি!</p>
        </div>
      );

    return list.map((item, i) => {
      let transactionName = item.method || "অন্যান্য লেনদেন";
      let amountValue = item.amount || 0;
      let iconStyles = "bg-orange-500/10 text-orange-400";
      let amountStyles = "text-orange-100";
      let iconComponent = <FiList size={20} />;

      if (type === "other") {
        if (item.register_bonus) {
          transactionName = "রেজিস্ট্রেশন বোনাস";
          amountValue = item.register_bonus;
          iconStyles = "bg-lime-500/10 text-lime-400";
          amountStyles = "text-lime-100";
          iconComponent = <FiGift size={20} />;
        } else if (item.checkin_bonus) {
          transactionName = "দৈনিক চেক-ইন বোনাস";
          amountValue = item.checkin_bonus;
          iconStyles = "bg-pink-500/10 text-pink-400";
          amountStyles = "text-pink-100";
          iconComponent = <FiCheckCircle size={20} />;
        } else if (item.level1_milestone_bonus) {
          transactionName = "লেভেল ১ মাইলস্টোন বোনাস";
          amountValue = item.level1_milestone_bonus;
          iconStyles = "bg-yellow-500/10 text-yellow-400";
          amountStyles = "text-yellow-100";
          iconComponent = <FiStar size={20} />;
        } else if (item.daily_income) {
          transactionName = `${item.packageName || "প্যাকেজ"} - দৈনিক আয়`;
          amountValue = item.daily_income;
          iconStyles = "bg-emerald-500/10 text-emerald-400";
          amountStyles = "text-emerald-100";
          iconComponent = <FiArrowDownLeft size={20} />;
        } else if (item.admin_adjustment !== undefined) {
          amountValue = item.admin_adjustment;
          if (amountValue > 0) {
            transactionName = "অ্যাডমিন কর্তৃক যোগ";
            iconStyles = "bg-cyan-500/10 text-cyan-400";
            amountStyles = "text-cyan-100";
            iconComponent = <FiArrowDownLeft size={20} />;
          } else {
            transactionName = "অ্যাডমিন কর্তৃক কর্তন";
            iconStyles = "bg-red-500/10 text-red-400";
            amountStyles = "text-red-400";
            iconComponent = <FiArrowUpRight size={20} />;
          }
        }
      }

      const displayAmount =
        type === "other" ? Math.abs(amountValue) : item.amount;
      const amountColorStyle =
        type === "deposit"
          ? "text-[#4A90E2]"
          : type === "withdraw"
          ? "text-slate-800"
          : "text-slate-700";

      return (
        <div
          key={i}
          className="group relative bg-white border border-gray-100 hover:border-blue-100 hover:shadow-lg hover:shadow-blue-50/50 rounded-2xl p-5 mb-4 transition-all duration-300 shadow-sm"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50/30 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center border border-gray-50 shadow-sm ${
                  type === "deposit"
                    ? "bg-blue-50 text-[#4A90E2]"
                    : type === "withdraw"
                    ? "bg-slate-50 text-slate-400"
                    : "bg-blue-50 text-[#4A90E2]"
                } transition-all group-hover:scale-110`}
              >
                {type === "deposit" ? (
                  <FiArrowDownLeft size={22} />
                ) : type === "withdraw" ? (
                  <FiArrowUpRight size={22} />
                ) : (
                  iconComponent
                )}
              </div>
              <div>
                <p className="text-slate-700 font-black text-sm mb-1 uppercase tracking-tight">
                  {transactionName}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-[10px] font-black tracking-widest uppercase">
                    {new Date(item.createdAt).toLocaleDateString("en-IN", { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="w-1 h-1 bg-slate-200 rounded-full" />
                  <span className="text-slate-400 text-[10px] font-black tracking-widest uppercase">
                    {new Date(item.createdAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true
                    })}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <p className={`text-lg font-black tracking-tight ${amountColorStyle}`}>
                ৳{displayAmount.toLocaleString("en-IN")}
              </p>
              {(type === "deposit" || type === "withdraw") && (
                <StatusBadge status={item.status} />
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  const getSlidingBackgroundPosition = () => {
    if (activeTab === "deposit") return "translate-x-0";
    if (activeTab === "withdraw") return "translate-x-[100%]";
    return "translate-x-[200%]";
  };

  return (
    <div className="font-sans relative overflow-x-hidden text-slate-800">
      <div className="max-w-lg mx-auto bg-white min-h-screen pb-20 relative z-10">
        <header className="sticky top-0 z-50 py-3 bg-white border-b border-gray-100 shadow-sm text-center">
          <h1 className="text-xl font-black text-slate-800 tracking-tight">
            রেকর্ড ইতিহাস
          </h1>
        </header>

        <div className="p-5">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-gray-100 mb-8 relative">
            {["deposit", "withdraw", "other"].map((tab, idx) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 relative z-10 ${
                  activeTab === tab
                    ? "text-white shadow-lg"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {tab === "deposit" && (
                  <FiArrowDownLeft
                    size={14}
                    className={activeTab === tab ? "animate-pulse" : ""}
                  />
                )}
                {tab === "withdraw" && "উত্তোলন "}
                {tab === "withdraw" && (
                  <FiArrowUpRight
                    size={14}
                    className={activeTab === tab ? "animate-pulse" : ""}
                  />
                )}
                {tab === "deposit" && "জমা"}
                {tab === "other" && "অন্যান্য "}
                {tab === "other" && (
                  <FiList
                    size={14}
                    className={activeTab === tab ? "animate-pulse" : ""}
                  />
                )}
              </button>
            ))}
            <div
              className={`absolute top-1.5 bottom-1.5 w-[calc(33.333%-4px)] bg-gradient-to-br from-[#4A90E2] to-[#2C3E50] rounded-xl transition-all duration-500 ease-out left-[2px] shadow-lg shadow-blue-100 ${getSlidingBackgroundPosition()}`}
            ></div>
          </div>

          <div className="min-h-[300px]">
            {loading ? (
              <div className="flex items-center justify-center h-60">
                <DotsLoader />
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
