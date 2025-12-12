"use client";

import DotsLoader from "@/components/Loader";
import { useEffect, useState } from "react";
import {
  FiArrowDownLeft,
  FiArrowUpRight,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiFileText,
  FiList,
  FiGift, // রেজিস্ট্রেশন বোনাসের জন্য
} from "react-icons/fi";

export default function RecordHistory() {
  const [activeTab, setActiveTab] = useState("deposit");
  const [depositList, setDepositList] = useState([]);
  const [withdrawList, setWithdrawList] = useState([]);
  // 'অন্যান্য' ট্যাবের জন্য নতুন স্টেট
  const [otherList, setOtherList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Deposit History
  const fetchDeposits = async () => {
    try {
      const res = await fetch("/api/deposit/history");
      const data = await res.json();
      if (data.ok) setDepositList(data.list);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch Withdraw History
  const fetchWithdraws = async () => {
    try {
      const res = await fetch("/api/withdraw/history");
      const data = await res.json();
      if (data.ok) setWithdrawList(data.list);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch Other History (নতুন ফাংশন)
  const fetchOthers = async () => {
    try {
      const res = await fetch("/api/other-history");
      const data = await res.json();
      if (data.ok) setOtherList(data.list);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // তিনটি ডাটা একসাথে ফেচ করা হচ্ছে
    Promise.all([fetchDeposits(), fetchWithdraws(), fetchOthers()]).then(() => {
      setLoading(false);
    });
  }, []);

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
      case "cancelled":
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
      <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${styles}`}>
        {icon} {label}
      </span>
    );
  };

  // renderList ফাংশন আপডেট করা হয়েছে
  const renderList = (list, type) => {
    if (list.length === 0)
      return (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 opacity-60">
          <FiFileText size={40} className="mb-2" />
          <p className="text-sm">কোনো রেকর্ড পাওয়া যায়নি!</p>
        </div>
      );

    return list.map((item, i) => {
        let transactionName = "অন্যান্য লেনদেন";
        let amountValue = 0;
        let iconStyles = 'bg-orange-500/10 text-orange-400';
        let amountStyles = 'text-orange-100';

        // 'other' টাইপের জন্য বিশেষ লজিক
        if (type === 'other') {
            if (item.register_bonus) {
                transactionName = "রেজিস্ট্রেশন বোনাস";
                amountValue = item.register_bonus;
                iconStyles = 'bg-lime-500/10 text-lime-400';
                amountStyles = 'text-lime-100';
            } else if (item.checkin_bonus) {
                transactionName = "দৈনিক চেক-ইন বোনাস";
                amountValue = item.checkin_bonus;
            } else if (item.admin_adjustment !== undefined) {
                amountValue = item.admin_adjustment;
                if (amountValue > 0) {
                    transactionName = "অ্যাডমিন কর্তৃক যোগ";
                    iconStyles = 'bg-cyan-500/10 text-cyan-400';
                    amountStyles = 'text-cyan-100';
                } else {
                    transactionName = "অ্যাডমিন কর্তৃক কর্তন";
                    iconStyles = 'bg-red-500/10 text-red-400';
                    amountStyles = 'text-red-100';
                }
            }
        }
        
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
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-white/5 ${
                  type === 'deposit' 
                  ? 'bg-cyan-500/10 text-cyan-400' 
                  : type === 'withdraw'
                  ? 'bg-purple-500/10 text-purple-400'
                  : iconStyles // 'other' এর জন্য নির্ধারিত স্টাইল
              }`}>
                  {type === 'deposit' 
                  ? <FiArrowDownLeft size={20} /> 
                  : type === 'withdraw' 
                  ? <FiArrowUpRight size={20} />
                  : item.register_bonus // রেজিস্ট্রেশন বোনাসের জন্য বিশেষ আইকন
                    ? <FiGift size={20} />
                    : <FiList size={20} />} 
              </div>

              <div>
                <p className="text-gray-200 font-bold text-sm mb-0.5">
                  {/* লেনদেনের নাম */}
                  {type === 'other' ? transactionName : item.method}
                </p>
                <p className="text-gray-500 text-[10px] flex items-center gap-1">
                   <span className="font-mono">{new Date(item.createdAt).toLocaleDateString()}</span>
                   <span>•</span>
                   <span className="font-mono">{new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <p className={`text-lg font-black font-mono ${
                  type === 'deposit' 
                  ? 'text-cyan-100' 
                  : type === 'withdraw' 
                  ? 'text-purple-100'
                  : amountStyles // 'other' এর জন্য নির্ধারিত কালার
              }`}>
                  ৳{type === 'other' ? amountValue : item.amount}
              </p>
              {/* স্ট্যাটাস শুধুমাত্র deposit/withdraw এর জন্য */}
              {(type === 'deposit' || type === 'withdraw') && <StatusBadge status={item.status} />}
            </div>
          </div>
        </div>
      );
    });
  };

  // স্লাইডিং ব্যাকগ্রাউন্ডের পজিশন নির্ধারণ
  const getSlidingBackgroundPosition = () => {
    switch (activeTab) {
        case 'deposit':
            // 1st tab 
            return 'translate-x-0';
        case 'withdraw':
            // 2nd tab 
            return 'translate-x-[100%]'; 
        case 'other':
            // 3rd tab 
            return 'translate-x-[200%]';
        default:
            return 'translate-x-0';
    }
  }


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
                    <FiArrowDownLeft className={activeTab === "deposit" ? "animate-bounce" : ""} /> জমা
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
                    উত্তোলন <FiArrowUpRight className={activeTab === "withdraw" ? "animate-bounce" : ""} />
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
                    অন্যান্য <FiList className={activeTab === "other" ? "animate-bounce" : ""} />
                </button>


                {/* Sliding Background (3টি ট্যাবের জন্য) */}
                <div 
                    // w-[calc(33.333%-4px)] এই ক্লাসের মাধ্যমে w-1/3 এর জন্য সঠিক width সেট করা হয়েছে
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
                    renderList(depositList, 'deposit')
                ) : activeTab === "withdraw" ? (
                    renderList(withdrawList, 'withdraw')
                ) : (
                    // 'other' ট্যাবের কন্টেন্ট
                    renderList(otherList, 'other')
                )}
            </div>
        </div>
      </div>
    </div>
  );
}