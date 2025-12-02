"use client";
import {
  FiChevronRight,
  FiCreditCard,
  FiShare2,
  FiInfo,
  FiMessageSquare,
  FiSend,
  FiLogOut,
  FiDollarSign,
} from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { FiCopy } from "react-icons/fi";
import { useState } from "react";
// Service Item
const ServiceItem = ({ icon, label, href }) => (
  <Link
    href={href}
    className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 transition-colors"
  >
    <div className="flex items-center gap-4">
      {icon}
      <span className="text-white font-medium">{label}</span>
    </div>
    <FiChevronRight className="text-gray-400" />
  </Link>
);

// Info Card
const InfoCard = ({ label, value, iconSrc, isId = false, colSpan = false }) => (
  <div
    className={`bg-black backdrop-blur-sm rounded-xl p-4 flex flex-col items-center justify-center text-center ${
      colSpan ? "col-span-2" : ""
    }`}
  >
    <Image src={iconSrc} alt={label} width={40} height={40} className="mb-2" />
    <p className="text-sm text-gray-300">{label}</p>
    <p className={`font-bold mt-1 ${isId ? "text-lg" : "text-xl"}`}>{value}</p>
  </div>
);

const MyProfile = () => {
  const { user } = useAuth();

  const [copied, setCopied] = useState(false);

  const copyReferId = () => {
    navigator.clipboard.writeText(user?.referCode || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  console.log("User in MyProfile:", user);



  // প্রোফাইল ডেটা
  const profileData = {
    avatar: "/profile/avatar.png",
    id: "929",
    num: "01569110022",
    status: "Active",
  };

  const userData = {
    balance: 410,
    id: "0148258522",
    totalRecharge: 0,
    withdrawable: 0,
    productIncome: 160,
  };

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
    {
      icon: <FiLogOut className="text-red-400" size={24} />,
      label: "লগ আউট",
      href: "/logout",
    },
  ];

  return (
    <div className="bg-slate-900 max-w-lg mx-auto pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 pt-1 bg-slate-800/80 backdrop-blur-sm text-center shadow-lg">
        <Image
          src="/amd.png"
          alt="Aramco Logo"
          width={120}
          height={40}
          className="mx-auto"
        />
      </header>

      {/* User Info Header (Merged Here) */}
      <div className="bg-slate-800 p-4">
        <div className="flex items-center gap-4">
          <Image
            src={"/WomanUser.png"}
            alt="User Avatar"
            width={64}
            height={64}
            className="rounded-full border-2 border-[#ff5500]"
          />

          <div>
            <div className="flex items-center gap-2">
              <p className="text-gray-300"> আমন্ত্রণ কোড: {user?.referCode} </p>

              {/* Status Badge */}
              {/* <span className="bg-green-500 text-white text-xs font-semibold px-2 py-0.5 rounded">
                {profileData.status}
              </span> */}

              {/* Copy Button */}
              <button
                onClick={copyReferId}
                className="p-1 rounded bg-slate-700 hover:bg-slate-600 transition"
              >
                <FiCopy className="text-gray-300" size={16} />
              </button>

              {/* Copied Text */}
              {copied && (
                <span className="text-green-400 text-xs ml-1">Copied!</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded">
                মোবা:
              </span>
              <p className="text-gray-400 font-mono">{user?.mobile}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Section */}
      <main className="p-4 space-y-8">
        {/* Info Grid */}
        <div className="grid grid-cols-2 text-[#ff5500] *:border-l-4  gap-4">
          <InfoCard
            iconSrc="/wallet2.png"
            label="ব্যালেন্স"
            value={`৳ ${user?.balance}`}
          />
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
            colSpan={true}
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
            <div className="space-y-3 text-[#ff5500] *:border-l-4 ">
              {serviceItems.map((item, index) => (
                <ServiceItem
                  key={index}
                  icon={item.icon}
                  label={item.label}
                  href={item.href}
                />
              ))}
            </div>
            num
          </div>
        </div>
      </main>
    </div>
  );
};

export default MyProfile;
