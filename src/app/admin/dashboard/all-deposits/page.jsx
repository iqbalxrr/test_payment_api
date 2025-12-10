"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Swal from "sweetalert2";
import { FiCheck, FiX, FiRefreshCcw, FiList, FiAlertCircle, FiLoader, FiClock, FiCheckCircle, FiXCircle } from "react-icons/fi"; // Added new icons
import { format } from 'date-fns';

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  customClass: {
    popup: 'bg-slate-700 text-white'
  }
});

// --- Status Badge Component (Unchanged) ---
/**
 * Renders the status badge based on the deposit status.
 * @param {string} status - The status of the deposit.
 * @returns {JSX.Element} The status badge element.
 */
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


export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // 🆕 New State for Status Filtering: Default to 'all'
  const [selectedStatus, setSelectedStatus] = useState('all');

  // 🚀 Fetch Deposits (Unchanged logic)
  const loadDeposits = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/deposit");
      const data = await res.json();

      if (data.ok) {
        // Sort deposits: Pending first, then by date (latest first)
        const sortedDeposits = data.deposits.sort((a, b) => {
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        setDeposits(sortedDeposits);
      } else {
        Toast.fire({
          icon: "error",
          title: data.error || "Failed to load deposits",
        });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "Server error while loading deposits" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeposits();
  }, [loadDeposits]);

  // ✅ Approve Deposit (Unchanged logic)
  const approveDeposit = async (id) => {
    // ... [Approve logic remains the same] ...
    if (isProcessing) return;
    setIsProcessing(true);
    
    try {
      const res = await fetch("/api/admin/deposit/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ depositId: id }),
      });

      const data = await res.json();

      if (data.ok) {
        Toast.fire({ icon: "success", title: "Deposit Approved" });
        loadDeposits();
      } else {
        Toast.fire({ icon: "error", title: data.error || "Failed to Approve" });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "Server Error during approval" });
    } finally {
      setIsProcessing(false);
    }
  };

  // ❌ Reject Deposit (Unchanged logic)
  const rejectDeposit = (id) => {
    // ... [Reject logic remains the same] ...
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
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      
      setIsProcessing(true);
      try {
        const res = await fetch("/api/admin/deposit/reject", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ depositId: id }),
        });

        const data = await res.json();

        if (data.ok) {
          Toast.fire({ icon: "success", title: "Deposit Rejected" });
          loadDeposits();
        } else {
          Toast.fire({ icon: "error", title: data.error || "Failed to Reject" });
        }
      } catch (err) {
        Toast.fire({ icon: "error", title: "Server Error during rejection" });
      } finally {
        setIsProcessing(false);
      }
    });
  };
  
  // 🆕 Filtered Deposits Calculation
  const filteredDeposits = useMemo(() => {
    if (selectedStatus === 'all') {
      return deposits;
    }
    return deposits.filter(d => d.status === selectedStatus);
  }, [deposits, selectedStatus]);


  // 🆕 Status Filter Button Component
  const StatusFilterButton = ({ status, label, icon: Icon, colorClass }) => (
    <button
      onClick={() => setSelectedStatus(status)}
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
            ? deposits.length // Show total count for 'All'
            : deposits.filter(d => d.status === status).length}
      </span>
    </button>
  );


  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 p-3 sm:p-4 lg:p-6">
      <div className="">
        
        {/* Header and Controls */}
        <div className="flex justify-between items-center mb-5 border-b border-slate-700 pb-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
             Deposit Requests
          </h1>
          
          {/* Reload Button */}
          <button
            onClick={loadDeposits}
            disabled={loading || isProcessing}
            className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-semibold transition duration-300 ease-in-out shadow-lg 
              ${loading || isProcessing 
                ? 'bg-blue-800 text-blue-300 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
              }`}
          >
            {loading ? <FiLoader className="animate-spin" /> : <FiRefreshCcw />} 
            {loading ? 'Refreshing' : 'Reload'}
          </button>
        </div>
        
        {/* 🆕 Status Filter Buttons */}
        <div className="flex flex-wrap gap-3 mb-6 p-3 bg-slate-800 rounded-lg shadow-inner">
            <StatusFilterButton 
                status="all" 
                label="All Requests" 
                icon={FiList} 
                colorClass="bg-blue-600" 
            />
            <StatusFilterButton 
                status="pending" 
                label="Pending" 
                icon={FiClock} 
                colorClass="bg-yellow-600" 
            />
            <StatusFilterButton 
                status="approved" 
                label="Approved" 
                icon={FiCheckCircle} 
                colorClass="bg-green-600" 
            />
            <StatusFilterButton 
                status="rejected" 
                label="Rejected" 
                icon={FiXCircle} 
                colorClass="bg-red-600" 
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
                <p className="text-sm text-gray-400">Try selecting a different status filter or click 'Reload' to fetch new data.</p>
            </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4"> 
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
                        <CompactDetailItem label="User" value={d.mobile} />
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
    </div>
  );
}

/**
 * Helper component for displaying a single detail item in a compact way. (Unchanged)
 */
const CompactDetailItem = ({ label, value }) => (
    <p className="text-xs truncate">
        <span className="font-medium text-gray-400 mr-1">{label}:</span> 
        <span className="text-gray-200 font-semibold">
            {value || 'N/A'}
        </span>
    </p>
);