"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useAuth } from "@/hooks/useAuth";

import {
  FiChevronRight,
  FiCreditCard,
  FiShare2,
  FiInfo,
  FiMessageSquare,
  FiSend,
  FiLogOut,
  FiDollarSign,
  FiActivity,
  FiBox,
} from "react-icons/fi";
import DotsLoader from "@/components/Loader";

/* ---------- Sweet Alert Toast ---------- */
const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

/* ---------- Service Button Item ---------- */
const ServiceItem = ({ icon, label, href, onClick, isDestructive }) => {
  const Wrapper = onClick ? "button" : Link;
  const props = onClick ? { onClick } : { href };

  return (
    <Wrapper
      {...props}
      className={`group w-full flex items-center justify-between p-4 rounded-xl border border-white/5 bg-[#12141e] hover:bg-[#1a1d2d] transition-all duration-300 ${
        isDestructive ? "hover:border-red-500/50" : "hover:border-cyan-500/30"
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`p-2 rounded-full ${
            isDestructive
              ? "bg-red-500/10 text-red-500"
              : "bg-cyan-500/10 text-cyan-400 group-hover:text-white group-hover:bg-cyan-500/20"
          } transition-colors`}
        >
          {icon}
        </div>
        <span
          className={`font-medium ${
            isDestructive
              ? "text-red-400"
              : "text-gray-300 group-hover:text-white"
          }`}
        >
          {label}
        </span>
      </div>
      <div
        className={`p-1 rounded-full ${
          isDestructive
            ? "bg-red-500/10"
            : "bg-white/5 group-hover:bg-cyan-500/20"
        }`}
      >
        <FiChevronRight
          className={`${
            isDestructive
              ? "text-red-400"
              : "text-gray-500 group-hover:text-white"
          }`}
        />
      </div>
    </Wrapper>
  );
};

/* ---------- Card Component ---------- */
const InfoCard = ({ label, value, iconSrc }) => (
  <div className="relative group overflow-hidden bg-[#12141e] border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-cyan-500/30 transition-all duration-300">
    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-bl-full -mr-4 -mt-4"></div>
    <div className="relative z-10 mb-2 p-2 bg-[#080a14] rounded-full border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
      <Image
        src={iconSrc}
        alt={label}
        width={28}
        height={28}
        className="object-contain"
      />
    </div>
    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
      {label}
    </p>
    <p className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300 group-hover:from-cyan-300 group-hover:to-blue-300 transition-all">
      {value}
    </p>
  </div>
);

export default function MyProfile() {
  const { user, logout, loading } = useAuth();

  /* ---------- Auto Redirect ---------- */
  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080a14]">
        <DotsLoader />
      </div>
    );
  if (!user) return null;

  /* ---------- Logout ---------- */
  const handleLogout = () => {
    logout();
    Toast.fire({
      icon: "success",
      title: `লগআউট সফল হয়েছে!`,
    });
    window.location.href = "/signin";
  };

  const walletData = {
    mainWallet: user?.balance || 0,
    businessWallet: user?.depositTotal || 0,
  };

  const userData = {
    bonusIncome: user?.dailyCheckinIncome || 0,
    totalRecharge: user?.depositTotal || 0,
    withdrawable: user?.balance || 0,
    productIncome: user?.earningsTotal || 0,
  };

  const serviceItems = [
    {
      icon: <FiDollarSign size={20} />,
      label: "টাকা তোলা",
      href: "/withdraw",
    },
    {
      icon: <FiCreditCard size={20} />,
      label: "ব্যাংক যোগ",
      href: "/add-bank",
    },
    {
      icon: <FiShare2 size={20} />,
      label: "শেয়ার করুন",
      href: "/team",
    },
    {
      icon: <FiInfo size={20} />,
      label: "আমাদের সম্পর্কে",
      href: "/about",
    },
    {
      icon: <FiMessageSquare size={20} />,
      label: "কাস্টমার সাপোর্ট",
      href: "https://t.me/your_channel_name",
    },
    {
      icon: <FiSend size={20} />,
      label: "অফিসিয়াল চ্যানেল",
      href: "https://t.me/your_channel_name",
    },
    {
      icon: <FiInfo size={20} />,
      label: "প্রশ্ন",
      href: "/faq",
    },
  ];

  return (
    <div className="  font-sans  overflow-x-hidden text-white">
      <div className="max-w-lg mx-auto bg-color min-h-screen pb-20  z-10">
        <header className="sticky top-0 z-50 pt-1 max-w-lg mx-auto border-b border-white/10 g-gray-900/60 backdrop-blur-sm text-center shadow-lg">
          <Image
            src="/amd.png"
            alt="Logo"
            width={120}
            height={40}
            className="mx-auto"
          />
        </header>

        {/* ---------------- WALLET SECTION (HERO) ---------------- */}
        <div className="px-4 pt-4 mb-2">
          <div className="rounded-3xl px-4 py-6 bg-gradient-to-br from-[#151825] to-[#0f1016] border border-white/10 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-b from-blue-600/10 to-transparent rounded-bl-full"></div>

            <div className="relative z-10 ">
               {/* <span className="flex justify-end text-gray-400 text-xs pb-1">( আইডি :{user?.userId} )</span> */}
              {/* Balance Display */}
              <div className="flex justify-between items-start space-y-6">
               
                <div>
                  <p className="text-sm text-gray-400 font-medium mb-1 flex items-center gap-2">
                    <FiActivity className="text-cyan-400" /> প্রধান ওয়ালেট 
                  </p>
                  <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-blue-200">
                    ৳{walletData.mainWallet.toLocaleString("en-IN")}
                  </h2>
                </div>
                <div className="text-right">
                   <p className="text-[12px] text-gray-400 font-bold uppercase ">
                    (আইডি : {user?.mobile})
                  </p>
                  <p className="text-[14px] text-gray-500 font-bold uppercase mt-1">
                    মোট উত্তোলন :
                  </p>
                  <p className="text-xl font-bold text-gray-300">
                    ৳ {user?.totalWithdraw}
                  </p>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-4 gap-2 pt-4 border-t border-white/5">
                {[
                  { l: "ব্যাংক যোগ", i: "/depojit1.png", h: "/add-bank" },
                  { l: "প্রত্যাহার", i: "/member2.png", h: "/withdraw" },
                  { l: "অর্ডার", i: "/lift3.png", h: "/my-order" }, // Changed icon concept
                  { l: "রেকর্ড", i: "/report3.png", h: "/record-history" }, // Changed icon concept
                ].map((item, idx) => (
                  <Link
                    key={idx}
                    href={item.h}
                    className="group flex flex-col items-center gap-2"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#1e2130] flex items-center justify-center border border-white/5 group-hover:border-cyan-500/50 group-hover:bg-[#252a3d] transition-all duration-300 shadow-lg">
                      <Image
                        src={item.i}
                        width={24}
                        height={24}
                        alt=""
                        className="group-hover:scale-110 transition-transform"
                      />
                    </div>
                    <span className="text-[13px] text-gray-400 font-bold group-hover:text-cyan-400 transition-colors">
                      {item.l}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ---------------- MAIN SECTION ---------------- */}
        <main className="p-5 space-y-8">
          {/* Info Cards Grid */}
          <div className="grid grid-cols-2 gap-4">
            <InfoCard
              iconSrc="/id1.png"
              label="বোনাস আয়"
              value={`৳ ${userData.bonusIncome}`}
            />
            <InfoCard
              iconSrc="/report3.png"
              label="মোট রিচার্জ"
              value={`৳ ${userData.totalRecharge}`}
            />
            <InfoCard
              iconSrc="/cash-register4.png"
              label="প্রত্যাহারযোগ্য"
              value={`৳ ${userData.withdrawable}`}
            />
            <InfoCard
              iconSrc="/arn.png"
              label="পণ্যের আয়"
              value={`৳ ${user?.earnedIncome || 0}`}
            />
          </div>

          {/* Services List */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2 px-2">
              <FiBox className="text-purple-400" />
              <h2 className="text-lg font-bold text-white">আমার সেবা</h2>
            </div>

            <div className="space-y-3">
              {serviceItems.map((item, i) => (
                <ServiceItem
                  key={i}
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                />
              ))}

              {/* Logout Button - Distinct Style */}
              <ServiceItem
                icon={<FiLogOut size={20} />}
                label="লগ আউট"
                onClick={handleLogout}
                isDestructive={true}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Animation Style */}
      <style jsx global>{`
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
}
