"use client";

import { useEffect, useState, useMemo } from "react";
import Swal from "sweetalert2";
import { 
    FiCheck, 
    FiX, 
    FiRefreshCcw, 
    FiDollarSign, // Used for Withdraws title
    FiAlertCircle, 
    FiLoader, 
    FiClock, 
    FiCheckCircle, 
    FiXCircle,
    FiUser
} from "react-icons/fi";
import { format } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

// --- Status Badge Component (Reused from Deposit Page) ---
const StatusBadge = ({ status }) => {
  let colorClass = "bg-gray-500";
  let text = status?.toUpperCase() || 'UNKNOWN';

  switch (status) {
    case "approved":
      colorClass = "bg-green-600";
      break;
    case "cancelled":
      colorClass = "bg-red-600"; // Using 'cancelled' as 'rejected'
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
const StatusFilterButton = ({ status, label, icon: Icon, colorClass, selectedStatus, onSelect, data }) => {
  // Translate 'rejected' filter to 'cancelled' API status for counting
  const statusForCount = status === 'rejected' ? 'cancelled' : status;
  const isActive = (selectedStatus === status) || (selectedStatus === 'rejected' && status === 'cancelled');

  return (
      <button
          onClick={() => onSelect(status)}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 shadow-md ${
              isActive
                  ? `${colorClass} text-white ring-2 ring-offset-2 ring-offset-slate-900 ${colorClass.replace('bg-', 'ring-')}`
                  : `bg-slate-700 hover:bg-slate-600 text-gray-300`
          }`}
      >
          <Icon className="w-4 h-4" />
          {label}
          <span className="ml-1 text-xs font-bold px-2 py-0.5 rounded-full bg-slate-800 bg-opacity-50">
              {status === 'all' 
                  ? data.length
                  : data.filter(w => w.status === statusForCount).length}
          </span>
      </button>
  );
};

// API Functions
const fetchWithdraws = async () => {
    const response = await api.get("/admin/withdraw/list");
    return response.data.list;
};

const approveWithdrawApi = async (id) => {
    const response = await api.post("/admin/withdraw/approve", { withdrawId: id });
    return response.data;
};

const cancelWithdrawApi = async (id) => {
    const response = await api.post("/admin/withdraw/cancel", { withdrawId: id });
    return response.data;
};

export default function AdminWithdrawsPage() {
  const { alerts, removeAlert, success, error } = useCustomAlert();
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchMobile, setSearchMobile] = useState(''); // Search State

  // 🚀 Fetch Withdraws
  const { data: withdraws = [], isLoading: loading, refetch: loadWithdraws } = useQuery({
      queryKey: ["adminWithdraws"],
      queryFn: fetchWithdraws,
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
      mutationFn: approveWithdrawApi,
      onSuccess: (data) => {
          if ((data && data.ok) || (data && data.success) || (data && !data.error)) { // Check for various success indicators
            success("Withdraw Approved");
            queryClient.invalidateQueries(["adminWithdraws"]);
          } else {
             error(data.error || "Failed to Approve");
          }
      },
      onError: (error) => {
           error(error.response?.data?.error || "Server Error during approval");
      }
  });

  // Cancel Mutation
  const cancelMutation = useMutation({
      mutationFn: cancelWithdrawApi,
      onSuccess: (data) => {
          if (data.ok) {
            success("Withdraw Cancelled & Refunded");
            queryClient.invalidateQueries(["adminWithdraws"]);
          } else {
             error(data.error || "Failed to Cancel/Refund");
          }
      },
      onError: (error) => {
           error(error.response?.data?.error || "Server Error during cancellation");
      }
  });

  const isProcessing = approveMutation.isPending || cancelMutation.isPending;

  // ✅ Approve Withdraw
  const approveWithdraw = (id) => {
    if (isProcessing) return;
    approveMutation.mutate(id);
  };

  // ❌ Cancel/Reject Withdraw
  const cancelWithdraw = (id) => {
    if (isProcessing) return;

    Swal.fire({
      title: "Confirm Cancellation & Refund",
      text: "This withdraw will be cancelled and the amount will be refunded to the user's balance. Are you sure?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626", // Red 600
      cancelButtonColor: "#4b5563", // Gray 600
      confirmButtonText: "Yes, Cancel & Refund!",
      customClass: {
        popup: 'bg-slate-800 text-white',
        title: 'text-white',
        content: 'text-gray-200'
      }
    }).then((result) => {
      if (result.isConfirmed) {
         cancelMutation.mutate(id);
      }
    });
  };
  
  // 1. Filter by Mobile First (for counts)
  const searchedWithdraws = useMemo(() => {
    if (!searchMobile) return withdraws;
    return withdraws.filter(w => w.mobile?.includes(searchMobile));
  }, [withdraws, searchMobile]);

  // 2. Filter by Status (for display)
  const filteredWithdraws = useMemo(() => {
    let result = searchedWithdraws;
    if (selectedStatus !== 'all') {
        const statusToFilter = selectedStatus === 'rejected' ? 'cancelled' : selectedStatus;
        result = result.filter(w => w.status === statusToFilter);
    }
    return result;
  }, [searchedWithdraws, selectedStatus]);





  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 p-3 sm:p-4 lg:p-4">
      <div className="">
        
        {/* Header and Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-5 border-b border-slate-700 pb-3 gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <FiDollarSign/> Withdraw Requests
          </h1>

          <div className="flex items-center gap-3 w-full md:w-auto">
             {/* Search Input */}
            <div className="relative w-full md:w-auto grow">
              <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search User Mobile..." 
                value={searchMobile}
                onChange={(e) => setSearchMobile(e.target.value)}
                className="w-full md:w-64 bg-slate-800 text-white pl-10 pr-4 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-blue-500"
              />
            </div>
            
            {/* Reload Button */}
            <button
              onClick={() => loadWithdraws()}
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
        
        {/* Status Filter Buttons */}
        <div className="flex flex-wrap gap-3 mb-6 p-3 bg-slate-800 rounded-lg shadow-inner">
            <StatusFilterButton 
                status="all" 
                label="All" 
                icon={FiDollarSign} 
                colorClass="bg-blue-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedWithdraws}
            />
            <StatusFilterButton 
                status="pending" 
                label="Pending" 
                icon={FiClock} 
                colorClass="bg-yellow-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedWithdraws}
            />
            <StatusFilterButton 
                status="approved" 
                label="Approved" 
                icon={FiCheckCircle} 
                colorClass="bg-green-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedWithdraws}
            />
            <StatusFilterButton 
                status="cancelled" // Using 'cancelled' as the internal status name
                label="Cancelled/Refunded" // Displayed label
                icon={FiXCircle} 
                colorClass="bg-red-600"
                selectedStatus={selectedStatus}
                onSelect={setSelectedStatus}
                data={searchedWithdraws}
            />
        </div>


        {/* Content Area */}
        {loading && (
          <div className="flex justify-center items-center h-40">
            <FiLoader className="w-8 h-8 animate-spin text-blue-500" />
            <p className="ml-3 text-md">Loading withdraw requests...</p>
          </div>
        )}
        
        {!loading && filteredWithdraws.length === 0 ? (
            <div className="text-center p-8 bg-slate-800 rounded-lg shadow-inner">
                <FiAlertCircle className="w-10 h-10 mx-auto text-yellow-500 mb-2" />
                <p className="text-lg font-medium">No {selectedStatus === 'all' ? '' : selectedStatus.toUpperCase()} Withdraw Requests Found.</p>
                <p className="text-sm text-gray-400">Try selecting a different status filter or click &apos;Reload&apos; to fetch new data.</p>
            </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4"> 
            {filteredWithdraws.map((w) => (
              <div
                key={w._id}
                className="relative p-3 rounded-lg shadow-lg transition duration-300 hover:shadow-pink-500/50 transform hover:-translate-y-0.5"
                style={{ backgroundColor: w.status === "pending" ? '#1e293b' : '#334155' }}
              >
                
                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                  <StatusBadge status={w.status} />
                </div>

                {/* Withdraw Details */}
                <div className="space-y-1 mt-1">
                    <p className="text-2xl font-extrabold text-pink-400 mb-3">
                        {w.finalAmount} ৳
                        <span className="text-sm font-normal text-gray-400 ml-1">(Net)</span>
                    </p>
                    
                    <CompactDetailItem label="Withdraw Amount" value={`${w.amount} ৳`} highlight={true} />
                    <CompactDetailItem label="Fee" value={`${w.fee || 0} ৳`} />
                    <CompactDetailItem label="Mobile" value={w.mobile} icon={FiUser}  />
                    <CompactDetailItem label="Method" value={w.method} />
                    <CompactDetailItem label="Withdraw No" value={w.account} highlight={true} />
                    <CompactDetailItem label="User ID" value={w.userId} />
                </div>
                
                {/* Timestamp */}
                <p className="text-[10px] text-gray-400 mt-3 pt-3 border-t border-slate-700">
                    <span className="font-medium">Request:</span> {w.createdAt ? format(new Date(w.createdAt), 'dd MMM, hh:mm a') : 'N/A'}
                </p>

                {/* Action Buttons (Only for Pending) */}
                {w.status === "pending" && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => approveWithdraw(w._id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-1 bg-green-600 hover:bg-green-700 text-white px-2 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:bg-green-800 disabled:cursor-not-allowed"
                    >
                      <FiCheck /> Approve
                    </button>

                    <button
                      onClick={() => cancelWithdraw(w._id)}
                      disabled={isProcessing}
                      className="flex-1 flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 text-white px-2 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:bg-red-800 disabled:cursor-not-allowed"
                    >
                      <FiX /> Cancel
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
 * Helper component for displaying a single detail item in a compact way. (Slightly modified to handle optional icon)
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