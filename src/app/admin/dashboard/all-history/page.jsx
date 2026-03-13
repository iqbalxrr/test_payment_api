"use client";

import { useState, useEffect, useMemo } from "react";
import {
  FiSearch,
  FiArrowUpRight,
  FiArrowDownLeft,
  FiActivity,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiLoader,
  FiUser,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

// Configuration
const ITEMS_PER_PAGE = 20;

/* ------------------------------------------------------
   STATUS BADGE
------------------------------------------------------ */
const StatusBadge = ({ status }) => {
  let color = "bg-gray-600";
  let icon = <FiClock className="w-3 h-3 mr-1" />;

  const s = status?.toLowerCase() || "";

  if (["completed", "approved", "success"].includes(s)) {
    color = "bg-green-600";
    icon = <FiCheckCircle className="w-3 h-3 mr-1" />;
  } else if (s === "pending") {
    color = "bg-yellow-600";
  } else if (["failed", "rejected"].includes(s)) {
    color = "bg-red-600";
    icon = <FiXCircle className="w-3 h-3 mr-1" />;
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] uppercase font-semibold rounded-full ${color} text-white shadow`}>
      {icon} {status || "N/A"}
    </span>
  );
};

const CompactDetailItem = ({ label, value, highlight = false }) => (
  <p className="text-xs flex justify-between gap-2">
    <span className="text-gray-500 font-medium">{label}:</span>
    <span className={`${highlight ? "text-yellow-400 font-semibold" : "text-gray-300 font-semibold"}`}>
      {value || "N/A"}
    </span>
  </p>
);


// API Function
const fetchHistory = async ({ queryKey }) => {
    const [_, mobile] = queryKey;
    const url = mobile
        ? `/admin/admin-history?mobile=${mobile}`
        : `/admin/admin-history`;
    const response = await api.get(url);
    return response.data;
};

/* ------------------------------------------------------
   TAB BUTTON COMPONENT (Outside main component)
------------------------------------------------------ */
const TabButton = ({ id, label, icon: Icon, colorClass, activeTab, onClick, count }) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center justify-center gap-2 px-4 py-2 text-sm rounded-xl transition-all shadow-sm
      ${activeTab === id
        ? `${colorClass} text-white ring-2 ring-offset-2 ring-gray-900`
        : "bg-slate-800 hover:bg-slate-700 text-gray-300"
      }`}
  >
    <Icon className="w-4 h-4" />
    {label}
    <span className="ml-1 text-[10px] px-2 py-0.5 bg-black/30 rounded-full">
      {count}
    </span>
  </button>
);

/* ------------------------------------------------------
   PAGINATION COMPONENT (Outside main component)
------------------------------------------------------ */
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  
  return (
    <div className="flex justify-center items-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 disabled:opacity-40"
      >
        <FiChevronLeft />
      </button>

      {[...Array(totalPages)].map((_, i) => (
        <button
          key={i}
          onClick={() => onPageChange(i + 1)}
          className={`w-9 h-9 rounded-full text-sm font-medium transition 
          ${currentPage === i + 1
            ? "bg-blue-600 text-white shadow-md"
            : "bg-slate-800 text-gray-400 hover:bg-slate-700 hover:text-white"
          }`}
        >
          {i + 1}
        </button>
      ))}

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 disabled:opacity-40"
      >
        <FiChevronRight />
      </button>
    </div>
  );
};


/* ------------------------------------------------------
   MAIN COMPONENT
------------------------------------------------------ */
export default function AdminHistoryPage() {
  const [mobile, setMobile] = useState("");
  // Debounced search for API
  const [debouncedMobile, setDebouncedMobile] = useState("");

  const [activeTab, setActiveTab] = useState("deposit");
  const [currentPage, setCurrentPage] = useState(1);

  // Debounce logic - reset page when search changes
  useEffect(() => {
    const handler = setTimeout(() => {
        setDebouncedMobile(mobile);
        setCurrentPage(1); // Reset page when search changes
    }, 400);

    return () => {
        clearTimeout(handler);
    };
  }, [mobile]);

  // Use Query
  const { data, isLoading: loading } = useQuery({
      queryKey: ["adminHistory", debouncedMobile],
      queryFn: fetchHistory,
      staleTime: 1000 * 60, // 1 minute
  });

  const user = data?.ok ? data.user : null;
  const deposits = data?.ok ? (data.deposits || []) : [];
  const withdraws = data?.ok ? (data.withdraws || []) : [];
  const others = data?.ok ? (data.others || []) : [];

  // Filter to show only approved deposits and withdrawals
  const approvedDeposits = deposits.filter(item => 
    item.status?.toLowerCase() === "approved"
  );
  const approvedWithdraws = withdraws.filter(item => 
    item.status?.toLowerCase() === "approved"
  );

  const rawList =
    activeTab === "deposit"
      ? approvedDeposits
      : activeTab === "withdraw"
      ? approvedWithdraws
      : others;

  const totalItems = rawList.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  // Derive the current page based on filters
  const effectiveCurrentPage = useMemo(() => {
    return currentPage > totalPages && totalPages > 0 ? 1 : currentPage;
  }, [currentPage, totalPages]);

  // Handler for tab changes - resets page to 1
  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setCurrentPage(1);
  };

  const currentList = useMemo(() => {
    const start = (effectiveCurrentPage - 1) * ITEMS_PER_PAGE;
    return rawList.slice(start, start + ITEMS_PER_PAGE);
  }, [rawList, effectiveCurrentPage]);

  /* ------------------------------------------------------
     RENDER UI
  ------------------------------------------------------ */
  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 p-5">
      
      <h1 className="text-3xl font-extrabold mb-5 flex items-center gap-2">
        <FiActivity className="text-blue-500" /> Transaction History
      </h1>

      {/* Search */}
      <div className="relative mb-6">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          placeholder="Search by Mobile Number..."
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-gray-200 shadow focus:ring-2 focus:ring-blue-600"
        />
      </div>

      {/* USER FOUND */}
      {user && (
        <div className="mb-6 p-4 bg-green-900/20 border border-green-800 rounded-lg flex items-center gap-3 text-green-400 shadow">
          <div className="p-2 bg-green-900 rounded-full">
            <FiUser />
          </div>
          <div>
            <p className="text-xs uppercase font-bold">User Found</p>
            <p className="text-lg font-semibold">{user.mobile}</p>
          </div>
        </div>
      )}

      {/* TABS */}
      <div className="flex flex-wrap gap-3 mb-6">
        <TabButton 
          id="deposit" 
          label="Deposits" 
          icon={FiArrowUpRight} 
          colorClass="bg-green-600" 
          activeTab={activeTab}
          onClick={handleTabChange}
          count={approvedDeposits.length}
        />
        <TabButton 
          id="withdraw" 
          label="Withdrawals" 
          icon={FiArrowDownLeft} 
          colorClass="bg-red-600" 
          activeTab={activeTab}
          onClick={handleTabChange}
          count={approvedWithdraws.length}
        />
        <TabButton 
          id="other" 
          label="Others" 
          icon={FiActivity} 
          colorClass="bg-purple-600" 
          activeTab={activeTab}
          onClick={handleTabChange}
          count={others.length}
        />
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="flex justify-center items-center h-40">
          <FiLoader className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : totalItems === 0 ? (
        
        <div className="text-center p-10 bg-slate-800 rounded-xl border border-slate-700">
          <FiAlertCircle className="text-slate-600 mx-auto mb-3" size={40} />
          <p className="text-gray-400 text-lg">No records found.</p>
        </div>

      ) : (
        <>
          <p className="text-sm text-gray-400 mb-4">
            Showing {currentList.length} of {totalItems} records
          </p>

          {/* GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {currentList.map((item, index) => {
              
              let displayAmount = item.amount;
              let displayType = item.method || activeTab;
              let positive = true;

              if (activeTab === "other") {
                if (item.register_bonus) {
                  displayType = "Registration Bonus";
                  displayAmount = item.register_bonus;
                } else if (item.checkin_bonus) {
                  displayType = "Daily Check-In";
                  displayAmount = item.checkin_bonus;
                } else if (item.level1_milestone_bonus) {
                  displayType = "Milestone Bonus";
                  displayAmount = item.level1_milestone_bonus;

                } else if (item.daily_income) {
                  displayType = "daily Product Income";
                  displayAmount = item.daily_income;
                } else if (item.admin_adjustment !== undefined) {
                  displayType = item.admin_adjustment > 0 ? "Admin Added" : "Admin Deducted";
                  displayAmount = item.admin_adjustment;
                  positive = item.admin_adjustment > 0;
                }
              }

              if (activeTab === "withdraw") positive = false;

              return (
                <div
                  key={index}
                  className="relative bg-slate-800 rounded-xl p-4 border border-slate-700 shadow hover:shadow-blue-500/20 hover:-translate-y-1 transition"
                >
                  {/* Status */}
                  {activeTab !== "other" && (
                    <div className="absolute right-4 top-4">
                      <StatusBadge status={item.status} />
                    </div>
                  )}

                  {/* Amount */}
                  <div className="mb-3">
                    <p className="text-xs text-gray-400">Amount</p>
                    <h2 className={`text-2xl font-extrabold mt-1 ${positive ? "text-green-400" : "text-red-400"}`}>
                      {positive ? "+" : "-"} {Math.abs(displayAmount)} ৳
                    </h2>
                  </div>

                  <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-700/50 space-y-1.5">
                    <CompactDetailItem label="Type" value={displayType} highlight />

                    {activeTab !== "other" && (
                      <>
                        <CompactDetailItem label="Method" value={item.method} />
                        {item.trxId && <CompactDetailItem label="TrxID" value={item.trxId} />}
                        {item.number && <CompactDetailItem label="Account" value={item.number} />}
                      </>
                    )}
                  </div>

                  <p className="text-[11px] text-gray-500 mt-3 flex items-center gap-1">
                    <FiClock /> {item.createdAt ? format(new Date(item.createdAt), "dd MMM yyyy, hh:mm a") : "N/A"}
                  </p>
                </div>
              );
            })}
          </div>

          <Pagination 
            currentPage={effectiveCurrentPage} 
            totalPages={totalPages} 
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
