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
        styles = "bg-green-500/10 text-green-400 border-green-500/20";
        icon = <FiCheckCircle size={12} />;
        label = "সফল";
        break;
      case "rejected":
        styles = "bg-red-500/10 text-red-400 border-red-500/20";
        icon = <FiXCircle size={12} />;
        label = "বাতিল";
        break;
      default:
        styles = "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
        icon = <FiClock size={12} className="animate-pulse" />;
        label = "অপেক্ষমান";
        break;
    }

    return (
      <span
        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${styles}`}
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
          ? "text-cyan-100"
          : type === "withdraw"
          ? "text-purple-100"
          : amountStyles;

      return (
        <div
          key={i}
          className="group relative bg-[#12141e] border border-white/5 hover:border-cyan-500/30 rounded-2xl p-4 mb-3 transition-all duration-300 shadow-md overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/5 blur-[30px] rounded-full group-hover:bg-cyan-500/10 transition-all"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border border-white/5 ${
                  type === "deposit"
                    ? "bg-cyan-500/10 text-cyan-400"
                    : type === "withdraw"
                    ? "bg-purple-500/10 text-purple-400"
                    : iconStyles
                }`}
              >
                {type === "deposit" ? (
                  <FiArrowDownLeft size={20} />
                ) : type === "withdraw" ? (
                  <FiArrowUpRight size={20} />
                ) : (
                  iconComponent
                )}
              </div>
              <div>
                <p className="text-gray-200 font-bold text-sm mb-0.5">
                  {transactionName}
                </p>
                <p className="text-gray-500 text-[10px] flex items-center gap-1 font-mono">
                  {new Date(item.createdAt).toLocaleDateString("bn-BD")} •{" "}
                  {new Date(item.createdAt).toLocaleTimeString("bn-BD", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <p className={`text-lg font-black font-mono ${amountColorStyle}`}>
                ৳{displayAmount}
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
    <div className="font-sans relative overflow-x-hidden text-white">
      <div className="max-w-lg mx-auto bg-color min-h-screen pb-20 relative z-10">
        <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
          <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-violet-600 tracking-wider">
            রেকর্ড ইতিহাস
          </h1>
        </header>

        <div className="p-5">
          <div className="flex bg-[#12141e] p-1.5 rounded-xl border border-white/10 mb-6 relative">
            {["deposit", "withdraw", "other"].map((tab, idx) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-300 relative z-10 ${
                  activeTab === tab
                    ? "text-white shadow-lg"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {tab === "deposit" && (
                  <FiArrowDownLeft
                    className={activeTab === tab ? "animate-bounce" : ""}
                  />
                )}
                {tab === "withdraw" && "উত্তোলন "}
                {tab === "withdraw" && (
                  <FiArrowUpRight
                    className={activeTab === tab ? "animate-bounce" : ""}
                  />
                )}
                {tab === "deposit" && "জমা"}
                {tab === "other" && "অন্যান্য "}
                {tab === "other" && (
                  <FiList
                    className={activeTab === tab ? "animate-bounce" : ""}
                  />
                )}
              </button>
            ))}
            <div
              className={`absolute top-1.5 bottom-1.5 w-[calc(33.333%-4px)] bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg transition-all duration-300 ease-out left-[2px] ${getSlidingBackgroundPosition()}`}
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
