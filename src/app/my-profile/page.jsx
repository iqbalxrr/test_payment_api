"use client";

import Image from "next/image";
import Link from "next/link";
import {  useEffect } from "react";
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
      className={`group w-full flex items-center justify-between p-4 rounded-2xl border border-gray-100 bg-white hover:bg-blue-50/30 transition-all duration-300 shadow-sm hover:shadow-md ${
        isDestructive ? "hover:border-red-200" : "hover:border-[#4A90E2]/30"
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isDestructive
              ? "bg-red-50 text-red-500"
              : "bg-blue-50 text-[#4A90E2] group-hover:bg-[#4A90E2] group-hover:text-white"
          } transition-all duration-300`}
        >
          {icon}
        </div>
        <span
          className={`font-bold text-sm ${
            isDestructive
              ? "text-red-500"
              : "text-slate-600 group-hover:text-[#4A90E2]"
          }`}
        >
          {label}
        </span>
      </div>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
          isDestructive
            ? "bg-red-50"
            : "bg-slate-50 group-hover:bg-[#4A90E2]/10"
        }`}
      >
        <FiChevronRight
          className={`${
            isDestructive
              ? "text-red-400"
              : "text-slate-300 group-hover:text-[#4A90E2]"
          }`}
        />
      </div>
    </Wrapper>
  );
};

/* ---------- Card Component ---------- */
const InfoCard = ({ label, value, iconSrc }) => (
  <div className="relative group overflow-hidden bg-white border border-gray-100 rounded-3xl p-5 flex flex-col items-center justify-center text-center hover:shadow-lg hover:shadow-blue-100 transition-all duration-300">
    <div className="absolute top-0 right-0 w-12 h-12 bg-blue-50 rounded-bl-full -mr-2 -mt-2 opacity-50"></div>
    <div className="relative z-10 mb-3 w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-gray-50 shadow-sm group-hover:scale-110 transition-transform">
      <Image
        src={iconSrc}
        alt={label}
        width={24}
        height={24}
        className="object-contain"
      />
    </div>
    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1.5">
      {label}
    </p>
    <p className="text-base font-black text-slate-800 group-hover:text-[#4A90E2] transition-colors">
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
      <div className="min-h-screen flex items-center justify-center bg-[#F0F7FF]">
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
      href: "https://t.me/amd_support01",
    },
    {
      icon: <FiSend size={20} />,
      label: "অফিসিয়াল চ্যানেল",
      href: "https://t.me/+-5FZSx4nBUI3NzE9",
    },
    {
      icon: <FiInfo size={20} />,
      label: "প্রশ্ন",
      href: "/faq",
    },
  ];

  return (
    <div className="font-sans overflow-x-hidden text-slate-800">
      <div className="max-w-lg mx-auto bg-white min-h-screen pb-20 z-10">
        <header className="sticky top-0 z-50 py-3 max-w-lg mx-auto bg-white border-b border-gray-100 text-center shadow-sm">
          <Image
            src="/amd.png"
            alt="Logo"
            width={100}
            height={32}
            className="mx-auto"
          />
        </header>

        {/* ---------------- WALLET SECTION (HERO) ---------------- */}
        <div className="px-4 pt-6 mb-8 mt-2">
          <div className="rounded-4xl px-6 py-8 bg-linear-to-br from-[#4A90E2] to-[#2C3E50] shadow-2xl relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>

            <div className="relative z-10 ">
              {/* Balance Display */}
              <div className="flex justify-between items-start mb-8">
                <div>
                  <p className="text-[10px] text-white/60 font-black uppercase tracking-widest mb-1.5 flex items-center gap-2">
                    <FiActivity size={12} className="text-white/80" /> প্রধান ওয়ালেট 
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white">৳</span>
                    <h2 className="text-4xl font-black text-white leading-none tracking-tight">
                      {walletData.mainWallet.toLocaleString("en-IN")}
                    </h2>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10 inline-block mb-3">
                    <p className="text-[10px] text-white/90 font-black tracking-wider uppercase">
                      আইডি : {user?.mobile}
                    </p>
                  </div>
                  <div className="mt-2">
                    <p className="text-[10px] text-white/50 font-black uppercase tracking-wider mb-0.5">
                      মোট উত্তোলন
                    </p>
                    <p className="text-xl font-black text-white">
                      ৳ {user?.totalWithdraw.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-4 gap-4 pt-6 border-t border-white/10">
                {[
                  { l: "ব্যাংক যোগ", i: "/depojit1.png", h: "/add-bank" },
                  { l: "প্রত্যাহার", i: "/member2.png", h: "/withdraw" },
                  { l: "অর্ডার", i: "/lift3.png", h: "/my-order" },
                  { l: "রেকর্ড", i: "/report3.png", h: "/record-history" },
                ].map((item, idx) => (
                  <Link
                    key={idx}
                    href={item.h}
                    className="group flex flex-col items-center gap-2"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white group-hover:shadow-lg transition-all duration-300">
                      <Image
                        src={item.i}
                        width={24}
                        height={24}
                        alt=""
                        className="group-hover:scale-110 group-hover:brightness-100 transition-all"
                        style={{ filter: "brightness(0) invert(1)" }}
                      />
                    </div>
                    <span className="text-[10px] text-white/80 font-black uppercase tracking-tight group-hover:text-white transition-colors">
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
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-[#4A90E2]">
                <FiBox size={18} />
              </div>
              <h2 className="text-lg font-black text-slate-800">আমার সেবা</h2>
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
