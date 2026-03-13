"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useAuth } from "@/hooks/useAuth";
import ShareModal from "@/components/ShareModal";

import {
  FiCreditCard,
  FiShare2,
  FiInfo,
  FiMessageSquare,
  FiSend,
  FiLogOut,
  FiArrowUpCircle,
  FiArrowRight,
  FiCheck,
} from "react-icons/fi";
import DotsLoader from "@/components/Loader";
import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

export default function MyProfile() {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const { user, logout, loading } = useAuth();
  const { alerts, removeAlert, success } = useCustomAlert();

  /* ---------- Auto Redirect ---------- */
  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);

  if (loading)
    return (
      <div className="min-h-screen max-w-lg mx-auto flex items-center justify-center bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
        <DotsLoader />
      </div>
    );
  if (!user) return null;

  /* ---------- Logout ---------- */
  const handleLogout = () => {
    logout();
    success(`লগআউট সফল হয়েছে!`);
    setTimeout(() => {
        window.location.href = "/signin";
    }, 5000);
  };

  // Generate referral link
  const referralLink = user?.referCode 
    ? `${window.location.origin}/signup?ref=${user.referCode}` 
    : `${window.location.origin}/signup`;

    const referCode = user?.referCode;

  const serviceItems = [
    {
      icon: <FiArrowUpCircle size={20} />,
      label: "টাকা তোলা",
      href: "/withdraw",
      color: "from-orange-500 to-pink-500",
    },
    {
      icon: <FiCreditCard size={20} />,
      label: "ব্যাংক যোগ",
      href: "/add-bank",
      color: "from-purple-500 to-indigo-500",
    },
    {
      icon: <FiShare2 size={20} />,
      label: "আমার শেয়ার",
      onClick: () => setIsShareModalOpen(true),
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <FiInfo size={20} />,
      label: "আমাদের সম্পর্কে",
      href: "/about",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <FiMessageSquare size={20} />,
      label: "কাস্টমার সাপোর্ট",
      href: "https://t.me/InsituHelp11",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: <FiSend size={20} />,
      label: "অফিসিয়াল চ্যানেল",
      href: "https://t.me/+_wMeknniyY44N2I1",
      color: "from-violet-500 to-purple-500",
    },
    {
      icon: <FiInfo size={20} />,
      label: "প্রশ্ন",
      href: "/faq",
      color: "from-amber-500 to-orange-500",
    },
  ];

  return (
    <div className="font-sans overflow-x-hidden max-w-lg mx-auto bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50 min-h-screen">
      <div className="pb-24">
        {/* HEADER */}
        <header className="pt-10 pb-6 px-5 text-center">
          <h1 className="text-sm font-black text-white">আমার প্রোফাইল</h1>
        </header>

        {/* USER INFO CARD */}
        <div className="px-5 mb-6">
          <div className="bg-gradient-to-br from-white/80 to-white/70 backdrop-blur-lg rounded-3xl p-6 border border-white/60 shadow-2xl">
            {/* User ID & Balance - Unified Single Card */}
            <div className="mb-5">
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 rounded-xl p-4 shadow-xl">
                {/* Animated Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl animate-pulse"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full blur-2xl"></div>
                </div>
                
                {/* Content */}
                <div className="relative z-10">
                  {/* User ID Section - Top */}
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/20">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/30">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[9px] text-white/70 font-semibold uppercase tracking-wider">ইউজার আইডি</p>
                        <p className="text-sm font-black text-white">{user?.mobile}</p>
                      </div>
                    </div>
                    
                    {/* Status Badge */}
                    <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full ring-1 ring-white/30">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                      <span className="text-[9px] font-bold text-white uppercase">Active</span>
                    </div>
                  </div>

                  {/* Balance Section - Bottom */}
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-6 h-6 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <span className="text-[10px] font-semibold text-white/80 uppercase tracking-wider">মোট ব্যালেন্স</span>
                    </div>
                    
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-white/90">৳</span>
                      <h2 className="text-4xl font-black text-white tracking-tight drop-shadow-lg">
                        {user?.balance?.toLocaleString("en-IN")}
                      </h2>
                    </div>
                  </div>
                  
                  {/* Shine Effect */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-white/30 to-transparent rounded-full blur-xl"></div>
                </div>
              </div>
            </div>

            {/* Stats Grid - Horizontal Pills */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-4 text-center">
                <p className="text-xs text-white/80 font-medium mb-1">বোনাস আয়</p>
                <p className="text-xl font-black text-white">৳{user?.dailyCheckinIncome || 0}</p>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-4 text-center">
                <p className="text-xs text-white/80 font-medium mb-1">মোট জমা</p>
                <p className="text-xl font-black text-white">৳{user?.depositTotal || 0}</p>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl p-4 text-center">
                <p className="text-xs text-white/80 font-medium mb-1">পণ্যের আয়</p>
                <p className="text-xl font-black text-white">৳{user?.earnedIncome || 0}</p>
              </div>
              <div className="bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl p-4 text-center">
                <p className="text-xs text-white/80 font-medium mb-1">মোট উত্তোলন</p>
                <p className="text-xl font-black text-white">৳{user?.totalWithdraw?.toLocaleString("en-IN")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="px-5 mb-6">
          <div className="grid grid-cols-2 gap-3">
            {[
              { l: "ব্যাংক যোগ", icon: <FiCreditCard size={28} />, h: "/add-bank" },
              { l: "প্রত্যাহার", icon: <FiArrowUpCircle size={28} />, h: "/withdraw" },
              { l: "দৈনিক বোনাস", icon: <FiCheck size={28} />, h: "/daily-checkin" },
              { l: "রেকর্ড", icon: <FiInfo size={28} />, h: "/record-history" },
            ].map((item, idx) => (
              <Link
                key={idx}
                href={item.h}
                className="group flex flex-col items-center gap-2 bg-gradient-to-br from-white/70 to-white/60 backdrop-blur-lg rounded-2xl p-3 border border-white/50 hover:bg-white/80 transition-all shadow-lg"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-500 transition text-white">
                  {item.icon}
                </div>
                <span className="text-[14px] text-slate-700 font-bold text-center">
                  {item.l}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* SERVICES - Simple List */}
        <div className="px-5 space-y-3">
          <h2 className="text-sm font-black text-slate-700 mb-3">সেবা সমূহ</h2>
          
          <div className="space-y-2">
            {serviceItems.map((item, i) => {
              const Component = item.onClick ? 'button' : Link;
              const props = item.onClick 
                ? { onClick: item.onClick, type: 'button' }
                : { href: item.href };
              
              return (
                <Component
                  key={i}
                  {...props}
                  className="group flex items-center gap-3 p-3 bg-gradient-to-r from-white/75 to-white/65 backdrop-blur-lg rounded-xl border border-white/50 hover:bg-white/85 hover:shadow-xl transition-all w-full text-left"
                >
                  {/* Gradient Icon */}
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform`}>
                    {item.icon}
                  </div>
                  
                  {/* Label */}
                  <span className="font-bold text-sm text-slate-700 flex-1">
                    {item.label}
                  </span>
                  
                  {/* Arrow */}
                  <FiArrowRight className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" size={18} />
                </Component>
              );
            })}
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-3 bg-red-500 hover:bg-red-600 rounded-xl transition-all shadow-lg active:scale-95 mt-4"
          >
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">
              <FiLogOut size={20} />
            </div>
            <span className="font-bold text-sm text-white flex-1">লগ আউট করুন</span>
          </button>

          {/* Share Modal */}
          <ShareModal 
            isOpen={isShareModalOpen}
            onClose={() => setIsShareModalOpen(false)}
            referralLink={referralLink}
            referCode={referCode}
          />
        </div>
      </div>
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}
