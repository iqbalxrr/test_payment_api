"use client";

import { useEffect, useState, useMemo } from "react";
import Swal from "sweetalert2";
import { FiCheck, FiX, FiRefreshCcw, FiList, FiAlertCircle, FiLoader, FiClock, FiCheckCircle, FiXCircle, FiUser } from "react-icons/fi"; 
import { format } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

// --- Status Badge Component (Unchanged) ---
const StatusBadge = ({ status }) => {
  let colorClass = "bg-gray-500";
  let text = status?.toUpperCase() || 'UNKNOWN';

  switch (status) {
    case "approved":
      colorClass = "bg-green-600";
      break;
    case "rejected":
      colorClass = "bg-red-600";
      break;
    case "pending":
      colorClass = "bg-yellow-500";
      break;
    default:
      colorClass = "bg-gray-500";
      text = 'UNKNOWN';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold leading-none rounded-full ${colorClass} text-white shadow-md`}>
      {text}
    </span>
  );
};

// 🆕 Status Filter Button Component (Moved Outside)
const StatusFilterButton = ({ status, label, icon: Icon, colorClass, selectedStatus, onSelect, data }) => (
  <button
    onClick={() => onSelect(status)}
    className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 shadow-md ${
      selectedStatus === status
        ? `${colorClass} text-white ring-2 ring-offset-2 ring-offset-slate-900 ${colorClass.replace('bg-', 'ring-')}` // Highlighted state
        : `bg-slate-700 hover:bg-slate-600 text-gray-300` // Default state
    }`}
  >
    <Icon className="w-4 h-4" />
    {label}
    <span className="ml-1 text-xs font-bold px-2 py-0.5 rounded-full bg-slate-800 bg-opacity-50">
      {status === 'all' 
          ? data.length // Show total count for 'All'
          : data.filter(d => d.status === status).length}
    </span>
  </button>
);

// API Functions
const fetchDeposits = async () => {
    const response = await api.get("/admin/deposit");
    return response.data.deposits;
};

const approveDepositApi = async (id) => {
    const response = await api.post("/admin/deposit/approve", { depositId: id });
    return response.data;
};

const rejectDepositApi = async (id) => {
    const response = await api.post("/admin/deposit/reject", { depositId: id });
    return response.data;
};


export default function AdminDepositsPage() {
  const { alerts, removeAlert, success, error } = useCustomAlert();
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchMobile, setSearchMobile] = useState(''); // Search state

  // 🚀 Fetch Deposits
  const { data: deposits = [], isLoading: loading, refetch: loadDeposits } = useQuery({
      queryKey: ["adminDeposits"],
      queryFn: fetchDeposits,
      select: (data) => {
          return data.sort((a, b) => {
            if (a.status === 'pending' && b.status !== 'pending') return -1;
            if (a.status !== 'pending' && b.status === 'pending') return 1;
            return new Date(b.createdAt) - new Date(a.createdAt);
          });
      }
  });

  // Approve Mutation
  const approveMutation = useMutation({
      mutationFn: approveDepositApi,
      onSuccess: (data) => {
          if (data.ok) {
            success("Deposit Approved");
            queryClient.invalidateQueries(["adminDeposits"]);
          } else {
            error(data.error || "Failed to Approve");
          }
      },
      onError: (error) => {
           error(error.response?.data?.error || "Server Error during approval");
      }
  });

  // Reject Mutation
  const rejectMutation = useMutation({
      mutationFn: rejectDepositApi,
      onSuccess: (data) => {
          if (data.ok) {
            success("Deposit Rejected");
            queryClient.invalidateQueries(["adminDeposits"]);
          } else {
            error(data.error || "Failed to Reject");
          }
      },
      onError: (error) => {
          error(error.response?.data?.error || "Server Error during rejection");
      }
  });

  const isProcessing = approveMutation.isPending || rejectMutation.isPending;

  // ✅ Approve Deposit
  const approveDeposit = (id) => {
    if (isProcessing) return;
    approveMutation.mutate(id);
  };

  // ❌ Reject Deposit
  const rejectDeposit = (id) => {
    if (isProcessing) return;

    Swal.fire({
      title: "Confirm Rejection",
      text: "Are you sure you want to reject this deposit request?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#4b5563",
      confirmButtonText: "Yes, Reject it!",
      customClass: {
        popup: 'bg-slate-800 text-white',
        title: 'text-white',
        content: 'text-gray-200'
      }
    }).then((result) => {
      if (result.isConfirmed) {
         rejectMutation.mutate(id);
      }
    });
  };
  
  // 1. Filter by Mobile First (for counts)
  const searchedDeposits = useMemo(() => {
    if (!searchMobile) return deposits;
    return deposits.filter(d => d.mobile?.includes(searchMobile));
  }, [deposits, searchMobile]);

  // 2. Filter by Status (for display)
  const filteredDeposits = useMemo(() => {
    let result = searchedDeposits;
    if (selectedStatus !== 'all') {
      result = result.filter(d => d.status === selectedStatus);
    }
    return result;
  }, [searchedDeposits, selectedStatus]);





  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 p-3 sm:p-4 lg:p-6">
      <div className="">
        
        {/* Header and Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-5 border-b border-slate-700 pb-3 gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
             Deposit Requests
          </h1>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative w-full md:w-auto grow">
                <input 
                type="text" 
                placeholder="Search Mobile..." 
                value={searchMobile}
                onChange={(e) => setSearchMobile(e.target.value)}
                className="w-full md:w-64 bg-slate-800 text-white px-4 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-blue-500"
                />
            </div>
            
            {/* Reload Button */}
            <button
                onClick={() => loadDeposits()}
                disabled={loading || isProcessing}
                className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-semibold transition duration-300 ease-in-out shadow-lg shrink-0
                ${loading || isProcessing 
                    ? 'bg-blue-800 text-blue-300 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
                }`}
            >
                {loading ? <FiLoader className="animate-spin" /> : <FiRefreshCcw />} 
                {loading ? 'Refreshing' : 'Reload'}
            </button>
          </div>
        </div>
        
        {/* 🆕 Status Filter Buttons */}
        <div className="flex flex-wrap gap-3 mb-6 p-3 bg-slate-800 rounded-lg shadow-inner">
            <StatusFilterButton 
                status="all" 
                label="All Requests" 
                icon={FiList} 
                colorClass="bg-blue-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedDeposits}
            />
            <StatusFilterButton 
                status="pending" 
                label="Pending" 
                icon={FiClock} 
                colorClass="bg-yellow-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedDeposits}
            />
            <StatusFilterButton 
                status="approved" 
                label="Approved" 
                icon={FiCheckCircle} 
                colorClass="bg-green-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedDeposits}
            />
            <StatusFilterButton 
                status="rejected" 
                label="Rejected" 
                icon={FiXCircle} 
                colorClass="bg-red-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedDeposits}
            />
        </div>


        {/* Content Area */}
        {loading && (
          <div className="flex justify-center items-center h-40">
            <FiLoader className="w-8 h-8 animate-spin text-blue-500" />
            <p className="ml-3 text-md">Loading deposit requests...</p>
          </div>
        )}
        
        {!loading && filteredDeposits.length === 0 ? (
            <div className="text-center p-8 bg-slate-800 rounded-lg shadow-inner">
                <FiAlertCircle className="w-10 h-10 mx-auto text-yellow-500 mb-2" />
                <p className="text-lg font-medium">No {selectedStatus === 'all' ? '' : selectedStatus.toUpperCase()} Deposit Requests Found.</p>
                <p className="text-sm text-gray-400">Try selecting a different status filter or click &apos;Reload&apos; to fetch new data.</p>
            </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4"> 
            {/* Using filteredDeposits here */}
            {filteredDeposits.map((d) => (
              <div
                key={d._id}
                className="relative p-3 rounded-lg shadow-lg transition duration-300 hover:shadow-blue-500/50 transform hover:-translate-y-0.5"
                style={{ backgroundColor: d.status === "pending" ? '#1e293b' : '#334155' }}
              >
                
                {/* Status Badge Positioned at top right */}
                <div className="absolute top-3 right-3">
                  <StatusBadge status={d.status} />
                </div>

                {/* Deposit Details */}
                <div className="space-y-1 mt-1">
                    <p className="text-2xl font-extrabold text-green-400 mb-3">
                        {d.amount} ৳
                    </p>
                    
                    <div className="grid grid-cols-1 gap-x-2 gap-y-1">
                        <CompactDetailItem label="Mobile" value={d.mobile} icon={FiUser}  />
                        <CompactDetailItem label="Method" value={d.method} />
                    </div>
                    
                    {/* TRX ID Highlighted Separately */}
                    <p className="text-sm pt-2">
                        <span className="font-medium text-gray-400 mr-1">TRX ID:</span> 
                        <span className="text-md font-bold text-yellow-300 break-all">{d.trxId || 'N/A'}</span>
                    </p>
                    <CompactDetailItem label="Package ID" value={d.packageId} />
                </div>
                
                {/* Timestamp */}
                <p className="text-[10px] text-gray-400 mt-3 pt-3 border-t border-slate-700">
                    <span className="font-medium">Request:</span> {d.createdAt ? format(new Date(d.createdAt), 'dd MMM, hh:mm a') : 'N/A'}
                </p>

                {/* Action Buttons */}
                {d.status === "pending" && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => approveDeposit(d._id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-1 bg-green-600 hover:bg-green-700 text-white px-2 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:bg-green-800 disabled:cursor-not-allowed"
                    >
                      <FiCheck /> Approve
                    </button>

                    <button
                      onClick={() => rejectDeposit(d._id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 text-white px-2 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:bg-red-800 disabled:cursor-not-allowed"
                    >
                      <FiX /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}

/**
 * Helper component for displaying a single detail item in a compact way. (Unchanged)
 */
const CompactDetailItem = ({ label, value, icon: Icon, highlight = false }) => (
    <p className={`text-xs truncate flex items-center`}>
        {Icon && <Icon className="w-3 h-3 text-gray-400 mr-1.5" />}
        <span className="font-medium text-gray-400 mr-1">{label}:</span> 
        <span className={`font-semibold ${highlight ? 'text-lg text-yellow-300' : 'text-gray-200'}`}>
            {value || 'N/A'}
        </span>
    </p>
);