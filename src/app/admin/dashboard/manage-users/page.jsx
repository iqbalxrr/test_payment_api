"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Swal from "sweetalert2";
import { 
    FiUsers, 
    FiLoader, 
    FiAlertCircle,
    FiEdit, 
    FiPlus, 
    FiMinus,
    FiTrendingUp,
    FiDollarSign,
    FiPhone,
    FiCreditCard, 
    FiCalendar, 
    FiCheckSquare, 
    FiZap,
    FiSearch, // For Search/Filter
    FiChevronLeft, // For Pagination
    FiChevronRight // For Pagination
} from "react-icons/fi";
import { format } from 'date-fns';

// --- Toast Setup (unchanged) ---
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

// --- CompactDetailItem (unchanged) ---
const CompactDetailItem = ({ label, value, icon: Icon, highlight = false }) => (
    <p className={`text-[14px] truncate flex items-center`}>
        {Icon && <Icon className="w-3 h-3 text-gray-400 mr-1.5" />}
        <span className="font-medium text-gray-400 mr-1">{label}:</span> 
        <span className={`font-semibold ${highlight ? 'text-sm text-yellow-300' : 'text-gray-200'}`}>
            {value || 'N/A'}
        </span>
    </p>
);

// --- Pagination Constants ---
const USERS_PER_PAGE = 12; // প্রতি পৃষ্ঠায় ইউজার সংখ্যা

export default function AdminManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // States for Filter and Pagination
  const [filterText, setFilterText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // States for Balance Modal (unchanged)
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [amount, setAmount] = useState('');
  const [updateType, setUpdateType] = useState('add');

  // 🚀 Fetch Users (unchanged logic)
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      // NOTE: You are using "/api/admin/user-manage/users" now, ensure this path is correct.
      const res = await fetch("/api/admin/user-manage/users"); 
      const data = await res.json();

      if (data.ok) {
        const sortedUsers = data.users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setUsers(sortedUsers);
        setCurrentPage(1); // Reset to first page after loading new data
      } else {
        Toast.fire({ icon: "error", title: data.error || "Failed to load users" });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "Server error while loading users" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // --- Filtering Logic ---
  const filteredUsers = useMemo(() => {
    if (!filterText) {
      return users;
    }
    const lowerCaseFilter = filterText.toLowerCase();

    return users.filter(user => 
        // Filter by Mobile or Refer Code or User ID
        user.mobile?.toLowerCase().includes(lowerCaseFilter) ||
        user.referCode?.toLowerCase().includes(lowerCaseFilter) ||
        user._id?.toLowerCase().includes(lowerCaseFilter)
    );
  }, [users, filterText]);


  // --- Pagination Logic ---
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * USERS_PER_PAGE;
    const endIndex = startIndex + USERS_PER_PAGE;
    return filteredUsers.slice(startIndex, endIndex);
  }, [filteredUsers, currentPage]);

  const goToNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  const goToPrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  // 💰 Open Balance Modal (unchanged)
  const openBalanceModal = (user) => {
    setSelectedUser(user);
    setAmount('');
    setUpdateType('add');
    setModalOpen(true);
  };

  // 💾 Handle Balance Update Submission (unchanged)
  const handleBalanceUpdate = async (e) => {
    e.preventDefault();
    if (isProcessing || !selectedUser || !amount) return;

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
        Toast.fire({ icon: "error", title: "Please enter a valid amount (> 0)" });
        return;
    }

    setIsProcessing(true);
    
    try {
      // NOTE: Ensure your POST API path is correct
      const res = await fetch("/api/admin/user-manage/update-balance", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            userId: selectedUser._id, 
            amount: numericAmount, 
            type: updateType 
        }),
      });

      const data = await res.json();

      if (data.ok) {
        Toast.fire({ icon: "success", title: data.message });
        loadUsers(); // Refresh data
        setModalOpen(false);
      } else {
        Toast.fire({ icon: "error", title: data.error || "Balance update failed" });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "Server Error during balance update" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-gray-100 p-3 sm:p-4 lg:p-4">
      <div className="">
        
        {/* Header and Controls */}
        <div className="flex justify-between items-center mb-5 border-b border-slate-700 pb-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <FiUsers className="text-purple-400" /> Manage Users
          </h1>
          
          {/* Reload Button */}
          <button
            onClick={loadUsers}
            disabled={loading || isProcessing}
            className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-semibold transition duration-300 ease-in-out shadow-lg 
              ${loading || isProcessing 
                ? 'bg-blue-800 text-blue-300 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
              }`}
          >
            {loading ? <FiLoader className="animate-spin" /> : 'Reload Users'}
          </button>
        </div>

        {/* Filter/Search Bar */}
        <div className="mb-6 p-4 bg-slate-800 rounded-lg shadow-inner flex items-center gap-4">
            <FiSearch className="w-5 h-5 text-gray-400" />
            <input
                type="text"
                placeholder="Search by Mobile, Refer Code, or User ID..."
                value={filterText}
                onChange={(e) => {
                    setFilterText(e.target.value);
                    setCurrentPage(1); // Reset pagination on filter change
                }}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-purple-500 focus:border-purple-500 placeholder-gray-400 text-sm"
            />
        </div>

        {/* Content Area */}
        {loading && (
          <div className="flex justify-center items-center h-40">
            <FiLoader className="w-8 h-8 animate-spin text-purple-500" />
            <p className="ml-3 text-md">Loading user data...</p>
          </div>
        )}
        
        {/* Empty State */}
        {!loading && filteredUsers.length === 0 ? (
            <div className="text-center p-8 bg-slate-800 rounded-lg shadow-inner">
                <FiAlertCircle className="w-10 h-10 mx-auto text-yellow-500 mb-2" />
                <p className="text-lg font-medium">
                    {filterText ? `No user found matching "${filterText}".` : 'No Users Found.'}
                </p>
            </div>
        ) : (
          <>
            {/* User Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4"> 
              {paginatedUsers.map((user) => {
                  const referringTotal = 
                      (user.level1Income || 0) + 
                      (user.level2Income || 0) + 
                      (user.level3Income || 0);

                  const hasBindCard = user.bindCard && user.bindCard.number;
                  
                  return (
                  <div
                      key={user._id}
                      className="relative p-4 rounded-lg shadow-lg transition duration-300 hover:shadow-purple-500/50 transform hover:-translate-y-0.5 bg-slate-800 border-t-4 border-purple-500"
                  >
                      
                      {/* Top Section: Balance & Mobile */}
                      <div className="flex justify-between items-start mb-3 border-b border-slate-700 pb-2">
                          <div>
                              <p className="text-xl font-extrabold text-green-400 leading-none">
                                  {user.balance?.toFixed(2) || '0.00'} ৳
                              </p>
                              <p className="text-xs text-gray-400">Current Balance</p>
                          </div>
                          <div className="text-right">
                              <p className="text-lg font-bold text-gray-100 flex items-center gap-1">
                                  <FiPhone className="w-4 h-4 text-purple-400" /> {user.mobile}
                              </p>
                              <p className="text-sm text-gray-500">
                                  Ref Code: <span className="text-yellow-300 bg-gray-700 px-2 py-1 rounded font-bold">{user.referCode || 'N/A'}</span>
                              </p>
                          </div>
                      </div>

                      {/* Middle Section: Financials & Activity */}
                      <div className="space-y-1">
                          <p className="text-sm font-semibold text-purple-400 mb-1">Financial Overview</p>
                          
                          <CompactDetailItem 
                              label="Deposit Total" 
                              value={`${user.depositTotal || 0} ৳`} 
                              icon={FiDollarSign} 
                          />
                          <CompactDetailItem 
                              label="Earnings Total" 
                              value={`${user.earningsTotal || 0} ৳`} 
                              icon={FiTrendingUp} 
                          />
                          <CompactDetailItem 
                              label="Total Refers" 
                              value={`${user.totalRefers || 0}`} 
                              icon={FiUsers} 
                          />
                          <CompactDetailItem 
                              label="Referring Income" 
                              value={`${referringTotal.toFixed(2)} ৳`} 
                              icon={FiZap} 
                              highlight={referringTotal > 0} 
                          />
                          <CompactDetailItem 
                              label="Total Withdraw" 
                              value={`${user.totalWithdraw || 0} ৳`} 
                              icon={FiCalendar} 
                          />
                          <CompactDetailItem 
                              label="Daily Check-in" 
                              value={`${user.dailyCheckinIncome || 0} ৳`} 
                              icon={FiCalendar} 
                          />
                          <CompactDetailItem 
                              label="Tasks Completed" 
                              value={user.tasksCompleted?.length || 0} 
                              icon={FiCheckSquare} 
                          />
                      </div>
                      
                      {/* Bottom Section: Bind Card Info */}
                      <div className="mt-4 pt-3 border-t border-slate-700 space-y-0.5">
                          <p className="text-sm font-semibold text-gray-400 mb-1 flex items-center gap-1">
                              <FiCreditCard className="w-4 h-4 text-pink-400" /> Bind Card Info
                          </p>
                          {hasBindCard ? (
                              <>
                                  <CompactDetailItem label="Account Name" value={user.bindCard.name} />
                                  <CompactDetailItem 
                                      label="Account No" 
                                      value={user.bindCard.number} 
                                      highlight={true}
                                  />
                                  <CompactDetailItem label="Method" value={user.bindCard.bankName} />
                              </>
                          ) : (
                              <p className="text-xs text-red-400 italic">No payment method bound.</p>
                          )}
                      </div>
                      
                      {/* Action Button */}
                      <button
                          onClick={() => openBalanceModal(user)}
                          className="w-full mt-4 flex items-center justify-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:opacity-50"
                          disabled={isProcessing}
                      >
                          <FiEdit /> Manage Balance
                      </button>
                  </div>
                  );
              })}
            </div>
          
            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center mt-6 space-x-4">
                    <button
                        onClick={goToPrevPage}
                        disabled={currentPage === 1 || isProcessing}
                        className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 text-white disabled:bg-slate-900 disabled:text-gray-600 transition"
                    >
                        <FiChevronLeft className="w-5 h-5" />
                    </button>
                    
                    <span className="text-sm font-medium text-gray-300">
                        Page <span className="text-purple-400 font-bold">{currentPage}</span> of <span className="font-bold">{totalPages}</span> 
                        <span className="ml-3 text-xs text-gray-500">({filteredUsers.length} results)</span>
                    </span>
                    
                    <button
                        onClick={goToNextPage}
                        disabled={currentPage === totalPages || isProcessing}
                        className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 text-white disabled:bg-slate-900 disabled:text-gray-600 transition"
                    >
                        <FiChevronRight className="w-5 h-5" />
                    </button>
                </div>
            )}
          </>
        )}
      </div>

      {/* 💰 Balance Management Modal (unchanged) */}
      {modalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setModalOpen(false)}>
          <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4 text-white border-b border-slate-700 pb-2 flex items-center gap-2">
                <FiEdit className="text-purple-400" /> Manage Balance for {selectedUser.mobile}
            </h2>
            <div className="mb-4">
                <p className="text-lg font-medium text-gray-300">
                    Current Balance: <span className="text-green-400 font-extrabold ml-2">{selectedUser.balance?.toFixed(2) || '0.00'} ৳</span>
                </p>
            </div>
            <form onSubmit={handleBalanceUpdate}>
              
              {/* Type Selection */}
              <div className="flex gap-4 mb-4">
                <button
                  type="button"
                  onClick={() => setUpdateType('add')}
                  className={`flex-1 py-2 rounded-lg font-semibold transition ${
                    updateType === 'add' ? 'bg-green-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  <FiPlus className="inline mr-1" /> Add Balance
                </button>
                <button
                  type="button"
                  onClick={() => setUpdateType('deduct')}
                  className={`flex-1 py-2 rounded-lg font-semibold transition ${
                    updateType === 'deduct' ? 'bg-red-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  <FiMinus className="inline mr-1" /> Deduct Balance
                </button>
              </div>

              {/* Amount Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-400 mb-1">Amount to {updateType === 'add' ? 'Add' : 'Deduct'} (৳)</label>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Enter amount"
                  required
                />
              </div>

              {/* Submit and Close Buttons */}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md font-medium transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`px-4 py-2 rounded-md font-medium transition ${
                    isProcessing ? 'bg-purple-800 text-purple-300 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 text-white active:scale-95'
                  }`}
                >
                  {isProcessing ? <FiLoader className="animate-spin inline mr-2" /> : 'Confirm Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}