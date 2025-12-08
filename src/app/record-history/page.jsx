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
  FiActivity 
} from "react-icons/fi";

export default function RecordHistory() {
  const [activeTab, setActiveTab] = useState("deposit");
  const [depositList, setDepositList] = useState([]);
  const [withdrawList, setWithdrawList] = useState([]);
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

  useEffect(() => {
    Promise.all([fetchDeposits(), fetchWithdraws()]).then(() => {
      setLoading(false);
    });
  }, []);

  // Status Badge Component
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
      <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${styles}`}>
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

    return list.map((item, i) => (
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
                : 'bg-purple-500/10 text-purple-400'
            }`}>
                {type === 'deposit' ? <FiArrowDownLeft size={20} /> : <FiArrowUpRight size={20} />}
            </div>

            <div>
              <p className="text-gray-200 font-bold text-sm mb-0.5">{item.method}</p>
              <p className="text-gray-500 text-[10px] flex items-center gap-1">
                 <span className="font-mono">{new Date(item.createdAt).toLocaleDateString()}</span>
                 <span>•</span>
                 <span className="font-mono">{new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <p className={`text-lg font-black font-mono ${
                type === 'deposit' ? 'text-cyan-100' : 'text-purple-100'
            }`}>
                ৳{item.amount}
            </p>
            <StatusBadge status={item.status} />
          </div>
        </div>
      </div>
    ));
  };

  return (
    <div className=" font-sans relative overflow-x-hidden text-white">
      

      <div className="max-w-lg mx-auto bg-color min-h-screen pb-20 relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400 tracking-wider">
               রেকর্ড ইতিহাস
            </h1>
        </header>

        <div className="p-5">
            {/* Tab Buttons (Segmented Control Style) */}
            <div className="flex bg-[#12141e] p-1.5 rounded-xl border border-white/10 mb-6 relative">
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
                
                {/* Sliding Background for Active Tab */}
                <div 
                    className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg transition-all duration-300 ease-out ${
                        activeTab === 'withdraw' ? 'left-[calc(50%+3px)]' : 'left-1.5'
                    }`}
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
                ) : (
                    renderList(withdrawList, 'withdraw')
                )}
            </div>
        </div>
      </div>
    </div>
  );
}