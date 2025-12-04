"use client";

import DotsLoader from "@/components/Loader";
import { useEffect, useState } from "react";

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

  const renderList = (list) => {
    if (list.length === 0)
      return (
        <p className="text-center text-gray-400 py-10">
          কোনো রেকর্ড পাওয়া যায়নি!
        </p>
      );

    return list.map((item, i) => (
      <div
        key={i}
        className="flex justify-between items-center p-2 border-b border-gray-700 bg-gray-800/40 rounded-md my-2"
      >
        <div>
          <p className="text-white font-semibold">{item.method}</p>
          <p className="text-gray-400 text-xs">
            {new Date(item.createdAt).toLocaleString()}
          </p>
        </div>
        <span>
          <p className="text-white font-semibold">৳ {item.amount}</p>
        </span>
        <span
          className={`px-3 rounded-lg text-white text-sm
            ${item.status === "pending" && "bg-yellow-500 "}
            ${item.status === "approved" && "bg-green-600"}
            ${item.status === "rejected" && "bg-red-600"}
          `}
        >
          {item.status === "pending" && "অপেক্ষমান"}
          {item.status === "approved" && "অনুমোদিত"}
          {item.status === "rejected" && "বাতিল"}
        </span>
      </div>
    ));
  };

  return (
    <div className="bg-[#101828] min-h-screen text-white max-w-lg mx-auto">
      {/* Header */}
      <div className="sticky top-0 bg-gray-900/80 backdrop-blur-sm  py-4 shadow-lg text-center font-bold text-xl">
        রেকর্ড ইতিহাস
      </div>

      {/* Tab Buttons */}
      <div className="flex justify-center gap-4 mt-4">
        <button
          onClick={() => setActiveTab("deposit")}
          className={`px-4 py-2 rounded-md font-semibold 
            ${activeTab === "deposit" ? "bg-blue-500" : "bg-gray-700"}
          `}
        >
          জমা ইতিহাস
        </button>

        <button
          onClick={() => setActiveTab("withdraw")}
          className={`px-4 py-2 rounded-md font-semibold 
            ${activeTab === "withdraw" ? "bg-blue-500" : "bg-gray-700"}
          `}
        >
          উত্তোলন ইতিহাস
        </button>
      </div>

      {/* Records */}
      <div className="p-4 mt">
        {loading ? (
         <DotsLoader/>
        ) : activeTab === "deposit" ? (
          renderList(depositList)
        ) : (
          renderList(withdrawList)
        )}
      </div>
    </div>
  );
}
