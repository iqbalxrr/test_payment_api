"use client";

import { useState, useMemo } from "react";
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
    FiChevronRight, // For Pagination
    FiLock // For Password Reset
} from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

// --- Toast Setup ---
import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

// --- CompactDetailItem ---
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
const USERS_PER_PAGE = 12;

// --- API Functions ---
const fetchUsers = async () => {
    const response = await api.get("/admin/user-manage/users");
    return response.data.users;
};

const updateUserBalance = async (data) => {
    const response = await api.post("/admin/user-manage/update-balance", data);
    return response.data;
};

export default function AdminManageUsersPage() {
  const queryClient = useQueryClient();
  
  // States for Filter and Pagination
  const [filterText, setFilterText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const { alerts, removeAlert, success, error } = useCustomAlert();

  // States for Balance Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [amount, setAmount] = useState('');
  const [updateType, setUpdateType] = useState('add');

  // 🚀 Fetch Users
  const { data: users = [], isLoading: loading, refetch: loadUsers } = useQuery({
      queryKey: ["adminUsers"],
      queryFn: fetchUsers,
      select: (data) => data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  });

  // Balance Mutation
  const balanceMutation = useMutation({
      mutationFn: updateUserBalance,
      onSuccess: (data) => {
          if (data.ok) {
            success(data.message);
            setModalOpen(false);
            queryClient.invalidateQueries(["adminUsers"]); // Refresh data
          } else {
            error(data.error || "Balance update failed");
          }
      },
      onError: (error) => {
          const errorMessage = error.response?.data?.error || "Server Error during balance update";
          error(errorMessage);
      }
  });

  const isProcessing = balanceMutation.isPending;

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

  // 💰 Open Balance Modal
  const openBalanceModal = (user) => {
    setSelectedUser(user);
    setAmount('');
    setUpdateType('add');
    setModalOpen(true);
  };

  // 💾 Handle Balance Update Submission
  const handleBalanceUpdate = (e) => {
    e.preventDefault();
    if (isProcessing || !selectedUser || !amount) return;

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
        error("Please enter a valid amount (> 0)");
        return;
    }

    balanceMutation.mutate({
        userId: selectedUser._id,
        amount: numericAmount,
        type: updateType
    });
  };

  // --- Package Management States ---
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [activePackages, setActivePackages] = useState([]);
  const [availablePackages, setAvailablePackages] = useState([]);
  const [selectedPkgId, setSelectedPkgId] = useState("");
  const [pkgLoading, setPkgLoading] = useState(false);

  // 📦 Open Package Modal
  const openPackageModal = async (user) => {
    setSelectedUser(user);
    setPkgModalOpen(true);
    setPkgLoading(true);
    try {
        // Fetch Active Packages for User
        const resOrders = await api.post("/admin/user-manage/packages", { 
            action: "fetch_active_packages", 
            userId: user._id 
        });
        setActivePackages(resOrders.data.activeOrders || resOrders.data.orders || []);

        // Fetch All Available Packages (for dropdown)
        const resPkgs = await api.post("/admin/user-manage/packages", { 
            action: "list_packages" 
        });
        setAvailablePackages(resPkgs.data.packages || []);
        
    } catch (err) {
        error("Failed to load package info");
    } finally {
        setPkgLoading(false);
    }
  };

  // ➕ Activate Package
  const handleActivatePackage = async () => {
    if (!selectedPkgId) {
        error("Please select a package");
        return;
    }
    try {
        setPkgLoading(true);
        const res = await api.post("/admin/user-manage/packages", {
            action: "activate",
            userId: selectedUser._id,
            packageId: selectedPkgId
        });
        if (res.data.ok) {
            success(res.data.message);
            // Refresh Active List
            openPackageModal(selectedUser);
        } else {
            error(res.data.error);
        }
    } catch (err) {
        error(err.response?.data?.error || "Failed to activate");
    } finally {
        setPkgLoading(false);
    }
  };

  // ❌ Deactivate Package
  const handleDeactivatePackage = async (orderId) => {
    if (!confirm("Are you sure you want to deactivate and remove this package?")) return;
    try {
        setPkgLoading(true);
        const res = await api.post("/admin/user-manage/packages", {
            action: "deactivate",
            orderId
        });
        if (res.data.ok) {
            success(res.data.message);
            // Refresh Active List
            openPackageModal(selectedUser);
        } else {
            error(res.data.error);
        }
    } catch (err) {
        error(err.response?.data?.error || "Failed to deactivate");
    } finally {
        setPkgLoading(false);
    }
  };

  // --- Password Management States ---
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [passLoading, setPassLoading] = useState(false);

  // 🔑 Open Password Modal
  const openPasswordModal = (user) => {
    setSelectedUser(user);
    setNewPassword("");
    setPasswordModalOpen(true);
  };

  // 💾 Handle Password Update
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
        error("Password must be at least 6 characters");
        return;
    }

    const result = await Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to change the password for ${selectedUser.mobile}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, change it!',
        background: '#1e293b',
        color: '#fff'
    });

    if (!result.isConfirmed) return;

    try {
        setPassLoading(true);
        const res = await api.post("/admin/user-manage/update-password", {
            userId: selectedUser._id,
            newPassword
        });

        if (res.data.ok) {
            success(res.data.message);
            setPasswordModalOpen(false);
        } else {
            error(res.data.error);
        }
    } catch (err) {
        error(err.response?.data?.error || "Failed to update password");
    } finally {
        setPassLoading(false);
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
            onClick={() => loadUsers()}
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
                              label="Package Income" 
                              value={`${user.earnedIncome || 0} ৳`} 
                              icon={FiTrendingUp} 
                          />
                          <CompactDetailItem 
                              label="Daily Check-in" 
                              value={`${user.dailyCheckinIncome || 0} ৳`} 
                              icon={FiCalendar} 
                          />
                          <CompactDetailItem 
                              label="Total Income" 
                              value={`${((Number(user.earnedIncome) || 0) + (Number(user.dailyCheckinIncome) || 0) + (Number(user.level1Income) || 0) + (Number(user.level2Income) || 0) + (Number(user.level3Income) || 0) + (Number(user.level4Income) || 0) + (Number(user.level5Income) || 0)).toFixed(2)} ৳`} 
                              icon={FiTrendingUp} 
                          />

                          <CompactDetailItem 
                              label="Total Refers" 
                              value={`${user.totalRefers || 0}`} 
                              icon={FiUsers} 
                          />
                          <CompactDetailItem 
                              label="Total Withdraw" 
                              value={`${user.totalWithdraw || 0} ৳`} 
                              icon={FiCalendar} 
                          />

                          {/* <CompactDetailItem 
                              label="Tasks Completed" 
                              value={user.tasksCompleted?.length || 0} 
                              icon={FiCheckSquare} 
                          /> */}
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
                      
                     {/* Bottom Section: Income & Deposit Details */}
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                        {/* Income Column */}
                        <div className="bg-slate-700/50 p-2 rounded">
                            <p className="text-xs text-gray-400 border-b border-gray-600 pb-1 mb-1">Commission Income</p>
                            <p className="text-xs text-gray-400">Total: <span className="text-white font-bold">{(user.level1Income + user.level2Income + user.level3Income + user.level4Income + user.level5Income || 0).toFixed(2)}</span></p>
                            <div className="grid grid-cols-2 gap-x-1">
                                <p className="text-[10px] text-gray-400">L1: <span className="text-yellow-400">{user.level1Income || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L2: <span className="text-yellow-400">{user.level2Income || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L3: <span className="text-yellow-400">{user.level3Income || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L4: <span className="text-yellow-400">{user.level4Income || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L5: <span className="text-yellow-400">{user.level5Income || 0}</span></p>
                            </div>
                        </div>

                        {/* Deposit Column */}
                        <div className="bg-slate-700/50 p-2 rounded">
                            <p className="text-xs text-gray-400 border-b border-gray-600 pb-1 mb-1">Team Deposit</p>
                            <p className="text-xs text-gray-400">Total: <span className="text-white font-bold">{user.totalTeamDeposit || 0}</span></p>
                            <div className="grid grid-cols-2 gap-x-1">
                                <p className="text-[10px] text-gray-400">L1: <span className="text-teal-400">{user.level1Deposit || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L2: <span className="text-teal-400">{user.level2Deposit || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L3: <span className="text-teal-400">{user.level3Deposit || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L4: <span className="text-teal-400">{user.level4Deposit || 0}</span></p>
                                <p className="text-[10px] text-gray-400">L5: <span className="text-teal-400">{user.level5Deposit || 0}</span></p>
                            </div>
                        </div>
                     </div>
                    {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                        <button
                            onClick={() => openBalanceModal(user)}
                            className="flex-1 flex items-center justify-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:opacity-50"
                            disabled={isProcessing}
                        >
                            <FiEdit /> Balance
                        </button>
                        <button
                            onClick={() => openPackageModal(user)}
                            className="flex-1 flex items-center justify-center gap-1 bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:opacity-50"
                            disabled={isProcessing}
                        >
                            <FiZap /> Packages
                        </button>
                         <button
                            onClick={() => openPasswordModal(user)}
                            className="flex items-center justify-center gap-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-1.5 text-sm rounded-md font-medium transition duration-200 active:scale-[0.98] disabled:opacity-50"
                            disabled={isProcessing}
                            title="Change Password"
                        >
                            <FiLock />
                        </button>
                      </div>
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

      {/* 💰 Balance Management Modal */}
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

      {/* 📦 Package Management Modal */}
      {pkgModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setPkgModalOpen(false)}>
          <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-2xl p-6 overflow-hidden max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <FiZap className="text-teal-400" /> Manage Packages ({selectedUser.mobile})
                </h2>
                <button onClick={() => setPkgModalOpen(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="overflow-y-auto flex-1 pr-2">
                {/* 1. Add New Package */}
                <div className="mb-6 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
                    <h3 className="text-md font-semibold text-teal-300 mb-3 flex items-center">
                        <FiPlus className="mr-1" /> Manually Activate Package
                    </h3>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <select 
                            className="flex-1 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white"
                            value={selectedPkgId}
                            onChange={(e) => setSelectedPkgId(e.target.value)}
                        >
                            <option value="">-- Select a Package --</option>
                            {availablePackages.map(pkg => (
                                <option key={pkg._id} value={pkg._id}>
                                    {pkg.name} - {pkg.amount}৳ (Daily: {pkg.dailyIncome}৳)
                                </option>
                            ))}
                        </select>
                        <button 
                            onClick={handleActivatePackage}
                            disabled={pkgLoading}
                            className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded font-medium disabled:opacity-50"
                        >
                            {pkgLoading ? 'Processing...' : 'Activate'}
                        </button>
                    </div>
                </div>

                {/* 2. Active Packages List */}
                <div>
                    <h3 className="text-md font-semibold text-gray-300 mb-3">Active Packages</h3>
                    {pkgLoading && activePackages.length === 0 ? (
                        <p className="text-gray-400">Loading...</p>
                    ) : activePackages.length === 0 ? (
                        <p className="text-gray-500 italic">No active packages found.</p>
                    ) : (
                        <div className="space-y-3">
                            {activePackages.map(order => (
                                <div key={order._id} className="p-3 bg-slate-700 rounded-lg flex justify-between items-center group hover:bg-slate-600 transition">
                                    <div>
                                        <p className="font-bold text-white">{order.packageName}</p>
                                        <div className="flex gap-3 text-xs text-gray-400 mt-1">
                                            <span>Price: {order.amount}৳</span>
                                            <span>Daily: {order.dailyIncome}৳</span>
                                            <span>Valid: {order.validDays} days</span>
                                        </div>
                                        {order.isAdminActivated && (
                                            <span className="inline-block mt-1 px-2 py-0.5 bg-yellow-600/30 text-yellow-300 text-[10px] rounded border border-yellow-600/50">
                                                By Admin
                                            </span>
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => handleDeactivatePackage(order._id)}
                                        className="text-red-400 hover:text-red-300 p-2 rounded hover:bg-red-900/30 transition"
                                        title="Deactivate & Delete"
                                    >
                                        Delete
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
          </div>
        </div>
      )}
      {/* 🔐 Password Reset Modal */}
      {passwordModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setPasswordModalOpen(false)}>
          <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
             <h2 className="text-xl font-bold mb-4 text-white border-b border-slate-700 pb-2 flex items-center gap-2">
                <FiLock className="text-red-400" /> Change Password
            </h2>
            <p className="text-sm text-gray-400 mb-4">
                Updating password for: <span className="text-white font-bold">{selectedUser.mobile}</span>
            </p>
            
            <form onSubmit={handlePasswordUpdate}>
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-400 mb-1">New Password</label>
                    <input
                        type="text"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-red-500 focus:border-red-500"
                        placeholder="Enter new password"
                        minLength={6}
                        required
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => setPasswordModalOpen(false)}
                        className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md font-medium transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={passLoading}
                        className={`px-4 py-2 rounded-md font-medium transition ${
                           passLoading ? 'bg-red-800 text-red-300 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white active:scale-95'
                        }`}
                    >
                        {passLoading ? <FiLoader className="animate-spin inline mr-2" /> : 'Update Password'}
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}