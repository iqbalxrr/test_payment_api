"use client";

import { useQuery } from "@tanstack/react-query";
import DotsLoader from "@/components/Loader";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import {
  FiUsers,
  FiChevronRight
} from "react-icons/fi";
import Swal from "sweetalert2";
import api from "@/lib/axios";
import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

// Fetcher function using Axios
const fetchTeamData = async () => {
  const response = await api.get("/team");
  return response.data;
};

const LevelBadge = ({ level, active, onClick }) => {
  const colors = [
    "from-blue-400 to-blue-600",
    "from-green-400 to-green-600",
    "from-yellow-400 to-yellow-600",
    "from-purple-400 to-purple-600",
    "from-pink-400 to-pink-600",
  ];
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all duration-300 ${active ? "scale-110 opacity-100" : "opacity-60 grayscale-[0.5]"}`}
    >
      <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${colors[level - 1]} p-0.5 shadow-lg`}>
        <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center border-2 border-white/10 relative overflow-hidden">
            <div className={`absolute inset-0 bg-gradient-to-t ${colors[level-1]} opacity-20`} />
            <span className="text-sm font-black text-white relative z-10">Lv.{level}</span>
        </div>
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-tight ${active ? "text-white" : "text-gray-500"}`}>Level {level}</span>
    </button>
  );
};

export default function MyTeam() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState(1);
  const { alerts, removeAlert, success } = useCustomAlert();

  const { data: resData, isLoading } = useQuery({
    queryKey: ["team", user?._id],
    queryFn: fetchTeamData,
    enabled: !!user,
    refetchInterval: 20000,
  });

  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);

  const copyToClipboard = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    success(`${type} কপি হয়েছে!`);
  };

  const maskNumber = (number) => {
    if (!number) return "Unknown";
    const str = String(number);
    if (str.length <= 6) return str;
    return str.slice(0, 3) + "*****" + str.slice(-3);
  };

  if (isLoading && !resData) return <DotsLoader />;

  const teamData = resData?.ok ? resData : null;
  const totalreferIncome =
    user?.level1Income + user?.level2Income + user?.level3Income + user?.level4Income + user?.level5Income || 0;

  const commissionRates = ["20%", "2%", "1%", "1%", "1%"];

  if (!teamData) return <DotsLoader />;

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-[#F0F7FF] text-slate-800 font-sans pb-24">
      {/* HEADER */}
      <header className=" bg-[#4A90E2] text-white pt-10 pb-5 shadow-md px-6 flex items-center justify-between">
         <div className="w-8" />
         <h1 className="text-sm font-bold">টিম</h1>
         <div className="w-8" />
      </header>

      <div className="">
        {/* GLOBAL STATS BOX */}
        <div className="bg-[#4A90E2] px-6 pb-6 pt-2">
            <div className="grid grid-cols-3 gap-2">
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/20">
                    <p className="text-[10px] text-white/70 font-bold uppercase tracking-wider mb-1">মোট মেম্বার</p>
                    <p className="text-white font-black text-lg leading-none">
                        {(teamData?.counts?.level1 || 0) + 
                         (teamData?.counts?.level2 || 0) + 
                         (teamData?.counts?.level3 || 0) +
                         (teamData?.counts?.level4 || 0) + 
                         (teamData?.counts?.level5 || 0)}
                    </p>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/20">
                    <p className="text-[10px] text-white/70 font-bold uppercase tracking-wider mb-1">মোট আয়</p>
                    <p className="text-white font-black text-lg leading-none">৳{(totalreferIncome || 0).toLocaleString("en-IN")}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/20">
                    <p className="text-[10px] text-white/70 font-bold uppercase tracking-wider mb-1">আজকের আয়</p>
                    <p className="text-white font-black text-lg leading-none">৳{(teamData?.income?.totalToday || 0).toLocaleString("en-IN")}</p>
                </div>
            </div>
        </div>

        {/* TOP PANEL - DARK BLUE GRADIENT */}
        <div className="bg-gradient-to-b from-[#4A90E2] to-[#2C3E50] px-4 pt-4 pb-12 rounded-b-[2rem] shadow-xl">
          {/* Level Badges Row */}
          <div className="flex justify-between px-2 mb-8">
            {[1, 2, 3, 4, 5].map((l) => (
              <LevelBadge key={l} level={l} active={activeTab === l} onClick={() => setActiveTab(l)} />
            ))}
          </div>

          {/* Stats White Card */}
          <div className="bg-white rounded-2xl p-6 shadow-2xl relative">
             <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-medium border-b border-gray-100 pb-3">
                    <span className="text-slate-500">রেফারেল নম্বর</span>
                    <span className="text-slate-800 font-bold">
                        {teamData?.counts?.deposited?.[`level${activeTab}`] || 0} / {teamData?.counts?.[`level${activeTab}`] || 0}
                    </span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium border-b border-gray-100 pb-3">
                    <span className="text-slate-500">আজকের বোনাস</span>
                    <span className="text-slate-800 font-bold text-lg">
                        ৳{(teamData?.income?.today[`level${activeTab}`] || 0).toLocaleString("en-IN")}
                    </span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">মোট বোনাস</span>
                    <span className="text-[#4A90E2] font-black text-xl">
                        ৳{(teamData?.income[`level${activeTab}Income`] || 0).toLocaleString("en-IN")}
                    </span>
                </div>
             </div>
             {/* Small triangle pointer */}
             <div className="absolute -top-3 left-[calc(20%*activeTab-10%)] transform -translate-x-1/2 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[12px] border-b-white transition-all duration-300" style={{ left: `${(activeTab * 20) - 10}%` }}></div>
          </div>
        </div>

        {/* COMMISSION INFO SECTION */}
        <div className="px-6 py-6">
            <h3 className="text-[#4A90E2] font-bold text-lg mb-3">রেফারেল লভ্যাংশ হার</h3>
            <div className="space-y-1.5">
                {[1, 2, 3, 4, 5].map((l) => (
                    <p key={l} className="text-[#2C3E50] font-bold text-sm flex items-center gap-2">
                        <FiChevronRight className="text-[#4A90E2]" />
                        {l === 1 ? "সরাসরি আমন্ত্রণ" : "টিম সংযুক্তি"} (ধাপ {l}): {commissionRates[l-1]}
                    </p>
                ))}
            </div>
        </div>

        {/* INVITE CODE SECTION */}
        <div className="px-6 mb-8">
            <div className="bg-white rounded-xl p-4 flex items-center justify-between border border-gray-100 shadow-sm transition-all hover:shadow-md">
                <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">আমন্ত্রণ কোড</span>
                    <span className="text-lg font-black text-orange-500">{user?.referCode || "..."}</span>
                </div>
                <button 
                  onClick={() => {
                    const link = `${window.location.origin}/signup?ref=${user?.referCode}`;
                    copyToClipboard(link, "লিঙ্ক");
                  }}
                  className="bg-[#4A90E2] hover:bg-[#357ABD] text-white px-8 py-2.5 rounded-lg font-bold transition-all active:scale-95 shadow-lg shadow-[#4A90E2]/20"
                >
                    কপি
                </button>
            </div>
        </div>

        {/* RECORDS SECTION */}
        <div className="px-6">
            <h3 className="text-xl font-black text-[#2C3E50] mb-5">রেকর্ডস</h3>
            
            <div className="space-y-4">
              {teamData.history.filter((h) => h.level === activeTab).length > 0 ? (
                teamData.history
                .filter((h) => h.level === activeTab)
                .map((h, idx) => (
                    <div key={`level-${h.level}-${h.time}-${h.mobile}`} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col gap-3">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-400 font-medium">সময়</span>
                            <span className="text-slate-700 font-semibold">{new Date(h.time).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-400 font-medium">আইডি</span>
                            <span className="text-slate-700 font-semibold">{maskNumber(h?.mobile)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400 font-medium text-sm">টাকা</span>
                            <span className="text-[#4A90E2] font-black text-lg">৳ {h.commission}</span>
                        </div>
                    </div>
                ))
              ) : (
                <div className="bg-white rounded-2xl p-10 flex flex-col items-center justify-center text-center border border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <FiUsers className="text-slate-300 text-2xl" />
                    </div>
                    <p className="text-slate-400 text-sm font-medium">এই লেভেলে কোনো হিস্টরি নেই</p>
                </div>
              )}
            </div>
        </div>
      </div>
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}
