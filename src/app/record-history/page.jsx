"use client";

import DotsLoader from "@/components/Loader";
import { useEffect, useState, useCallback } from "react";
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

export default function RecordHistory() {
  const [activeTab, setActiveTab] = useState("deposit");
  const [depositList, setDepositList] = useState([]);
  const [withdrawList, setWithdrawList] = useState([]);
  const [otherList, setOtherList] = useState([]);
  const [loading, setLoading] = useState(true);

  // ফাংশনগুলোকে useCallback দিয়ে মেমোয়াইজ করা হলো
  // এটি useEffect-এর dependency হিসাবে ব্যবহার করার জন্য একটি সেরা অভ্যাস।

  /**
   * @description Fetches deposit history from the API.
   */
  const fetchDeposits = useCallback(async () => {
    try {
      const res = await fetch("/api/deposit/history");
      if (!res.ok) throw new Error("Failed to fetch deposit history");
      const data = await res.json();
      if (data.ok) setDepositList(data.list || []);
    } catch (err) {
      console.error("Error fetching deposits:", err);
      // রিয়েল অ্যাপ্লিকেশনে এখানে ইউজারকে ত্রুটির বার্তা দেখানো যেতে পারে।
    }
  }, []); // ডিপেন্ডেন্সি অ্যারে খালি, কারণ কোনো বাইরের ভ্যালু ব্যবহার করা হয়নি।

  /**
   * @description Fetches withdraw history from the API.
   */
  const fetchWithdraws = useCallback(async () => {
    try {
      const res = await fetch("/api/withdraw/history");
      if (!res.ok) throw new Error("Failed to fetch withdraw history");
      const data = await res.json();
      if (data.ok) setWithdrawList(data.list || []);
    } catch (err) {
      console.error("Error fetching withdrawals:", err);
    }
  }, []);

  /**
   * @description Fetches other transaction history from the API.
   */
  const fetchOthers = useCallback(async () => {
    try {
      const res = await fetch("/api/other-history");
      if (!res.ok) throw new Error("Failed to fetch other history");
      const data = await res.json();
      if (data.ok) setOtherList(data.list || []);
    } catch (err) {
      console.error("Error fetching others:", err);
    }
  }, []);

  // --- useEffect-এর সংশোধন ---
  useEffect(() => {
    // ডেটা ফেচ করার জন্য একটি একক ফাংশন
    const loadAllHistory = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchDeposits(), fetchWithdraws(), fetchOthers()]);
      } catch (error) {
        console.error("Failed to load all history:", error);
      } finally {
        setLoading(false);
      }
    };

    loadAllHistory();
    // fetchDeposits, fetchWithdraws, fetchOthers এখন useCallback এর কারণে স্থিতিশীল।
    // তাই তাদেরকে এখানে dependency হিসাবে অন্তর্ভুক্ত করা ভালো অভ্যাস।
  }, [fetchDeposits, fetchWithdraws, fetchOthers]);
  // -------------------------

  // Status Badge Component - অপরিবর্তিত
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
      default: // pending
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

  // renderList ফাংশন: সামান্য পরিষ্কার করা হয়েছে
  const renderList = (list, type) => {
    if (list.length === 0)
      return (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 opacity-60">
          <FiFileText size={40} className="mb-2" />
          <p className="text-sm">কোনো রেকর্ড পাওয়া যায়নি!</p>
        </div>
      );

    return list.map((item, i) => {
      let transactionName = item.method || "অন্যান্য লেনদেন"; // Deposit/Withdraw এর জন্য item.method ব্যবহার
      let amountValue = item.amount || 0;
      let iconStyles = "bg-orange-500/10 text-orange-400";
      let amountStyles = "text-orange-100";
      let iconComponent = <FiList size={20} />;

      // 'other' টাইপের জন্য বিশেষ লজিক
      if (type === "other") {
        // 'other' লেনদেনের ক্ষেত্রে item.amount এর পরিবর্তে item-এর ভেতরের বোনাস/অ্যাডজাস্টমেন্ট প্রোপার্টিগুলো চেক করা হচ্ছে।
        // item.amount যদি থাকে, তবে তা ডিফল্ট হিসাবে ব্যবহৃত হতে পারে, কিন্তু আপনার লজিক অনুসারে এটিই ঠিক আছে।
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
          transactionName = `${item.packageName || "প্যাকেজ"} - দৈনিক আয়`;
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
            // নেগেটিভ অ্যাডজাস্টমেন্টের জন্য লাল রং ব্যবহার করা যেতে পারে
            iconStyles = "bg-red-500/10 text-red-400";
            amountStyles = "text-red-400"; // পরিবর্তনের জন্য কালার কোড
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
          className="group relative bg-[#12141e] border border-white/5 hover:border-cyan-500/30 rounded-2xl p-4 mb-3 transition-all duration-300 shadow-md hover:shadow-lg overflow-hidden"
        >
          {/* Glow Effect on Hover */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/5 blur-[30px] rounded-full group-hover:bg-cyan-500/10 transition-all"></div>

          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-4">
              {/* Icon Box */}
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
                  {/* লেনদেনের নাম */}
                  {transactionName}
                </p>
                <p className="text-gray-500 text-[10px] flex items-center gap-1">
                  <span className="font-mono">
                    {new Date(item.createdAt).toLocaleDateString("bn-BD")}
                  </span>
                  <span>•</span>
                  <span className="font-mono">
                    {new Date(item.createdAt).toLocaleTimeString("bn-BD", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <p className={`text-lg font-black font-mono ${amountColorStyle}`}>
                ৳{displayAmount}
              </p>
              {/* স্ট্যাটাস শুধুমাত্র deposit/withdraw এর জন্য */}
              {(type === "deposit" || type === "withdraw") && (
                <StatusBadge status={item.status} />
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  // স্লাইডিং ব্যাকগ্রাউন্ডের পজিশন নির্ধারণ - অপরিবর্তিত
  const getSlidingBackgroundPosition = () => {
    switch (activeTab) {
      case "deposit":
        return "translate-x-0";
      case "withdraw":
        return "translate-x-[100%]";
      case "other":
        return "translate-x-[200%]";
      default:
        return "translate-x-0";
    }
  };

  return (
    <div className=" font-sans relative overflow-x-hidden text-white">
      <div className="max-w-lg mx-auto bg-color min-h-screen pb-20 relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
          <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-violet-600 tracking-wider">
            রেকর্ড ইতিহাস
          </h1>
        </header>

        <div className="p-5">
          {/* Tab Buttons (3টি বাটন) */}
          <div className="flex bg-[#12141e] p-1.5 rounded-xl border border-white/10 mb-6 relative">
            {/* Deposit Tab */}
            <button
              onClick={() => setActiveTab("deposit")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-300 relative z-10 ${
                activeTab === "deposit"
                  ? "text-white shadow-lg"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <FiArrowDownLeft
                className={activeTab === "deposit" ? "animate-bounce" : ""}
              />{" "}
              জমা
            </button>

            {/* Withdraw Tab */}
            <button
              onClick={() => setActiveTab("withdraw")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-300 relative z-10 ${
                activeTab === "withdraw"
                  ? "text-white shadow-lg"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              উত্তোলন{" "}
              <FiArrowUpRight
                className={activeTab === "withdraw" ? "animate-bounce" : ""}
              />
            </button>

            {/* Other Tab (নতুন) */}
            <button
              onClick={() => setActiveTab("other")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-300 relative z-10 ${
                activeTab === "other"
                  ? "text-white shadow-lg"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              অন্যান্য{" "}
              <FiList
                className={activeTab === "other" ? "animate-bounce" : ""}
              />
            </button>

            {/* Sliding Background (3টি ট্যাবের জন্য) */}
            <div
              className={`absolute top-1.5 bottom-1.5 w-[calc(33.333%-4px)] bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg transition-all duration-300 ease-out left-[2px] ${getSlidingBackgroundPosition()}`}
            ></div>
          </div>

          {/* List Container */}
          <div className="min-h-[300px]">
            {loading ? (
              <div className="flex items-center justify-center h-60">
                <DotsLoader />
              </div>
            ) : activeTab === "deposit" ? (
              renderList(depositList, "deposit")
            ) : activeTab === "withdraw" ? (
              renderList(withdrawList, "withdraw")
            ) : (
              // 'other' ট্যাবের কন্টেন্ট
              renderList(otherList, "other")
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
