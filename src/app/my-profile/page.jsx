"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
  FiCopy,
} from "react-icons/fi";

/* ----------------------------------------------------
   SWEETALERT TOAST
---------------------------------------------------- */
const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

/* ----------------------------------------------------
   SERVICE ITEM COMPONENT
---------------------------------------------------- */
const ServiceItem = ({ icon, label, href, onClick }) => {
  const Wrapper = onClick ? "button" : Link;
  const props = onClick ? { onClick } : { href };

  return (
    <Wrapper
      {...props}
      className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-slate-600/50 transition-colors"
    >
      <div className="flex items-center gap-4">
        {icon}
        <span className="text-white font-medium">{label}</span>
      </div>
      <FiChevronRight className="text-gray-400" />
    </Wrapper>
  );
};

/* ----------------------------------------------------
   INFO CARD COMPONENT
---------------------------------------------------- */
const InfoCard = ({ label, value, iconSrc, colSpan = false }) => (
  <div
    className={`backdrop-blur-sm rounded-xl p-4 flex flex-col items-center justify-center text-center ${
      colSpan ? "col-span-2" : ""
    }`}
  >
    <Image src={iconSrc} alt={label} width={40} height={40} className="mb-2" />
    <p className="text-sm text-gray-300">{label}</p>
    <p className="font-bold text-xl mt-1">{value}</p>
  </div>
);

/* ----------------------------------------------------
   MAIN PROFILE COMPONENT
---------------------------------------------------- */
const MyProfile = () => {
  const { user, logout } = useAuth();
  const [copied, setCopied] = useState(false);

  /* ---------- Logout Handler ---------- */
  const handleLogout = () => {
    logout();

    Toast.fire({
      icon: "success",
      title: `লগআউট সফল হয়েছে!`,
    });

    window.location.href = "/signin";
  };

  /* ---------- Copy Refer ID ---------- */
  const copyReferId = () => {
    navigator.clipboard.writeText(user?.referCode || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  /* ---------- Wallet Data ---------- */
  const walletData = {
    mainWallet: user?.balance || 0,
    businessWallet: user?.depositTotal || 0,
  };

  /* ---------- User Data ---------- */
  const userData = {
    bonusIncome: user?.dailyCheckinIncome || 0,
    totalRecharge: user?.depositTotal || 0,
    withdrawable: user?.balance || 0,
    productIncome: user?.earningsTotal || 0,
  };

  /* ---------- Services List ---------- */
  const serviceItems = [
    {
      icon: <FiDollarSign className="text-blue-400" size={24} />,
      label: "টাকা তোলা",
      href: "/withdraw",
    },
    {
      icon: <FiCreditCard className="text-blue-400" size={24} />,
      label: "ব্যাঙ্ক কার্ড",
      href: "/bank-card",
    },
    {
      icon: <FiShare2 className="text-blue-400" size={24} />,
      label: "শেয়ার করুন",
      href: "/share",
    },
    {
      icon: <FiInfo className="text-blue-400" size={24} />,
      label: "আমাদের সম্পর্কে",
      href: "/about",
    },
    {
      icon: <FiMessageSquare className="text-blue-400" size={24} />,
      label: "TEL সাহায্য",
      href: "/help",
    },
    {
      icon: <FiSend className="text-blue-400" size={24} />,
      label: "TEL চ্যানেল",
      href: "/channel",
    },
  ];

  /* ----------------------------------------------------
      JSX START
  ---------------------------------------------------- */
  return (
    <div className="bg-[#101828] max-w-lg mx-auto pb-24">
      {/* ---------------- HEADER ---------------- */}
      <header className="sticky top-0 z-50 pt-1 bg-gray-900/80 backdrop-blur-sm text-center shadow-lg">
        <Image
          src="/amd.png"
          alt="Logo"
          width={120}
          height={40}
          className="mx-auto"
        />
      </header>

      {/* ---------------- USER INFO ---------------- */}
      <div className="bg-slate-900 p-4">
        <div className="flex items-center gap-4">
          <Image
            src={"/WomanUser.png"}
            alt="User Avatar"
            width={64}
            height={64}
            className="rounded-full border-2 border-[#2899ff]"
          />

          <div>
            {/* Refer Code */}
            <div className="flex items-center gap-2">
              <p className="text-gray-300">আমন্ত্রণ কোড: {user?.referCode}</p>

              <button
                onClick={copyReferId}
                className="p-1 rounded bg-slate-700 hover:bg-slate-600 transition"
              >
                <FiCopy className="text-gray-300" size={16} />
              </button>

              {copied && (
                <span className="text-green-400 text-xs ml-1">Copied!</span>
              )}
            </div>

            {/* Mobile Number */}
            <div className="flex items-center gap-2 mt-1">
              <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded">
                মোবা:
              </span>
              <p className="text-gray-400 font-mono">{user?.mobile}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- WALLET SECTION ---------------- */}
      <div className="p-4">
        <div className="rounded-2xl p-6 bg-[#1c1917]/70 border-l-4 border-[#2899ff] text-white shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-white/80">প্রধান ওয়ালেট</p>
                <p className="text-3xl font-bold">
                  ৳{walletData.mainWallet.toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-sm text-white/80">বিনিয়োগ ওয়ালেট</p>
                <p className="text-3xl font-bold">
                  ৳{walletData.businessWallet.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="w-24 h-24 relative">
              <Image
                src="/money-bag.png"
                alt="Wallet Icon"
                fill
                style={{ objectFit: "contain" }}
              />
            </div>
          </div>
          <div className="border-t border-white/20 my-4"></div>


          <div className="grid grid-cols-3 gap-4 text-center">
            {/* ব্যাঙ্ক যোগ */}
            <Link
              href="/add-bank"
              className="flex flex-col items-center p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="bg-white/20 p-3 rounded-full mb-1">
                <Image src="/depojit1.png" width={24} height={24} alt="" />
              </div>
              <span className="text-xs font-semibold">ব্যাঙ্ক যোগ</span>
            </Link>

            {/* উত্তোলন */}
            <Link
              href="/withdraw"
              className="flex flex-col items-center p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="bg-white/20 p-3 rounded-full mb-1">
                <Image src="/member2.png" width={24} height={24} alt="" />
              </div>
              <span className="text-xs font-semibold">উত্তোলন</span>
            </Link>

            {/* রেকর্ড */}
            <Link
              href="/record-history"
              className="flex flex-col items-center p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="bg-white/20 p-3 rounded-full mb-1">
                <Image src="/lift3.png" width={24} height={24} alt="" />
              </div>
              <span className="text-xs font-semibold">রেকর্ড</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ---------------- MAIN SECTION ---------------- */}
      <main className="p-4 space-y-8">
        {/* Info Cards */}
        <div className="grid grid-cols-2 text-[#2899ff] *:bg-[#1c1917]/70 *:border-l-4 gap-4">
          <InfoCard
            iconSrc="/id1.png"
            label="বোনাস আয়"
            value={`৳ ${userData.bonusIncome}`}
          />
          <InfoCard
            iconSrc="/report3.png"
            label="সমস্ত রিচার্জ"
            value={`৳ ${userData.totalRecharge}`}
          />
          <InfoCard
            iconSrc="/cash-register4.png"
            label="প্রত্যাহারযোগ্য"
            value={`৳ ${userData.withdrawable}`}
          />
          <InfoCard
            iconSrc="/arn.png"
            label="পণ্যের আয়"
            value={`৳ ${userData.productIncome}`}
          />
        </div>

        {/* Services */}
        <div
          className="rounded-xl p-6 bg-cover bg-center relative"
          style={{ backgroundImage: `url('/services-bg.jpg')` }}
        >
          <div className="absolute inset-0 bg-black/60 rounded-xl"></div>

          <div className="relative z-10 space-y-4">
            <h2 className="text-xl font-bold text-white text-center">
              আমার সেবা
            </h2>

            <div className="space-y-3 text-[#2899ff] *:bg-gray-800/70 *:border-l-4">
              {serviceItems.map((item, i) => (
                <ServiceItem
                  key={i}
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                />
              ))}

              {/* Logout */}
              <ServiceItem
                icon={<FiLogOut className="text-red-400" size={24} />}
                label="লগ আউট"
                onClick={handleLogout}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MyProfile;
