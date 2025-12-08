"use client";

import { useState, useEffect } from "react";
import {
  FiUsers,
  FiDollarSign,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiAward,
  FiActivity,
  FiTrendingUp,
} from "react-icons/fi";
import Swal from "sweetalert2";

// SweetAlert2 Toast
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

const itemsPerPage = 10;


const fallbackTeamData = {
  totalMembers1: 0,
  totalMembers2: 0,
  totalMembers3: 0,

  totalTodayIncome: 0,
  totalLifetimeIncome: 0,

  referralCode: "Loading...",
  referralLink: "#",

  history: [],
  income: {
    today: { level1: 0, level2: 0, level3: 0 },
    level1Income: 0,
    level2Income: 0,
    level3Income: 0,
  },

  counts: { level1: 0, level2: 0, level3: 0, deposited: { level1: 0, level2: 0, level3: 0 } },

  levels: [
    { level: 1, members: 0, commission: 25, memberList: [], deposited: 0 },
    { level: 2, members: 0, commission: 1, memberList: [], deposited: 0 },
    { level: 3, members: 0, commission: 1, memberList: [], deposited: 0 },
  ],
};


export default function MyTeam() {
  const [activeTab, setActiveTab] = useState(1);
  const [teamData, setTeamData] = useState(fallbackTeamData);
  const [listLoading, setListLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState({
    1: 1,
    2: 1,
    3: 1,
  });

  // --- FUNCTION: Mobile Number Masking ---
  const maskNumber = (number) => {
    if (!number) return "Unknown";
    const str = String(number);
    if (str.length <= 6) return str;
    // প্রথম ৩টি এবং শেষ ৩টি রেখে বাকিগুলো * করে দিবে
    return str.slice(0, 3) + "*****" + str.slice(-3);
  };
  // -------------------------------------------

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    Toast.fire({
      icon: "success",
      title: `${type} কপি হয়েছে!`,
    });
  };

  useEffect(() => {
    async function loadTeam() {
      try {
        setListLoading(true);
        const res = await fetch("/api/team");

        if (res.status === 401) {
          window.location.href = "/signin";
          return;
        }
        const data = await res.json();

         console.log(data);

        if (!data.ok) {
          Toast.fire({ icon: "error", title: "ডেটা লোড ব্যর্থ!" });
        } else {
          setTeamData({
            totalMembers1: data?.counts.level1,
            totalMembers2: data?.counts.level2,
            totalMembers3: data?.counts.level3,

            // আজকের মোট ইনকাম
            totalTodayIncome: data?.income.totalToday, 
            
            // লাইফটাইম ইনকাম
            totalLifetimeIncome: 
              (data?.income.level1Income || 0) +
              (data?.income.level2Income || 0) +
              (data?.income.level3Income || 0),
              
            referralCode: data?.referCode,
            referLink: data?.referLink,
            history: data.history,
            income: data.income,
            counts: data.counts,
            levels: [
              {
                level: 1,
                members: data.counts.level1,
                commission: 25,
                memberList: data.team.level1.map((u) => ({
                  phone: u.mobile,
                })),
                deposited: data.counts.deposited.level1, 
              },
              {
                level: 2,
                members: data.counts.level2,
                commission: 1,
                memberList: data.team.level2.map((u) => ({
                  phone: u.mobile,
                })),
                deposited: data.counts.deposited.level2, 
              },
              {
                level: 3,
                members: data.counts.level3,
                commission: 1,
                memberList: data.team.level3.map((u) => ({
                  phone: u.mobile,
                })),
                deposited: data.counts.deposited.level3, 
              },
            ],
          });
        }
      } catch (err) {
        Toast.fire({ icon: "error", title: "সার্ভার সমস্যা!" });
      } finally {
        setListLoading(false);
      }
    }
    loadTeam();
  }, []);



  const activeLevelData = teamData.levels.find((l) => l.level === activeTab);
  const totalPages = Math.ceil(
    activeLevelData.memberList.length / itemsPerPage
  );
  const startIndex = (currentPage[activeTab] - 1) * itemsPerPage;
  const currentMembers = activeLevelData.memberList.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const Pagination = ({ level }) => {
    const totalMembers = teamData.levels.find((l) => l.level === level)
      .memberList.length;

    const totalPages = Math.ceil(totalMembers / itemsPerPage);

    if (totalMembers <= itemsPerPage) return null;

    return (
      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          onClick={() =>
            currentPage[level] > 1 &&
            setCurrentPage({ ...currentPage, [level]: currentPage[level] - 1 })
          }
          className={`p-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-all ${
            currentPage[level] === 1 && "opacity-30 cursor-not-allowed"
          }`}
        >
          <FiChevronLeft size={20} />
        </button>

        <span className="px-4 py-1 text-sm font-bold bg-[#080a14] border border-gray-700 rounded-full text-white shadow-inner">
          {currentPage[level]} / {totalPages}
        </span>

        <button
          onClick={() =>
            currentPage[level] < totalPages &&
            setCurrentPage({ ...currentPage, [level]: currentPage[level] + 1 })
          }
          className={`p-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-all ${
            currentPage[level] === totalPages && "opacity-30 cursor-not-allowed"
          }`}
        >
          <FiChevronRight size={20} />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-white font-sans  overflow-x-hidden">
      <div className="max-w-lg mx-auto bg-color pb-30  z-10">
        {/* HEADER */}
        <header className="sticky top-0 z-50 bg-color backdrop-blur-xl border-b border-white/10 shadow-lg py-4 mb-6">
          <h1 className="text-center text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400 drop-shadow-lg">
            আমার টিম
          </h1>
        </header>

        <div className="px-4 space-y-6">
          
          {/* TOP STATS CARDS (DESIGN UPGRADE) */}
          <div className="space-y-4">
            
            {/* 1. লাইফটাইম আয় (Total Lifetime Income) - Big Card / Total Earning */}
            <div className="relative group rounded-2xl p-[1.5px] bg-gradient-to-br from-yellow-400 via-orange-500 to-red-600 shadow-xl">
              <div className="bg-[#10121b] rounded-2xl p-5 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                {/* Background Decoration */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/10 rounded-bl-full"></div>
                <div className="absolute bottom-0 left-0 w-12 h-12 bg-yellow-500/10 rounded-tr-full"></div>
                
                <div className="p-3 rounded-full bg-yellow-500/10 mb-2">
                  <FiDollarSign className="text-yellow-400 text-2xl" />
                </div>
                {/* ইনকাম বড় করে দেখানো হলো */}
                <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 mb-1">
                  ৳{teamData.totalLifetimeIncome.toLocaleString("en-IN")}
                </p>
                <p className="text-sm text-gray-300 font-extrabold uppercase tracking-widest">
                  মোট লাইফটাইম আয়
                </p>
              </div>
            </div>

            {/* 2. ছোট কার্ডগুলো (মোট সদস্য ও আজকের আয়) */}
            <div className="grid grid-cols-2 gap-4">
              
              {/* 2a. মোট সদস্য (Total Members) */}
              <div className="relative group rounded-xl p-[1px] bg-gradient-to-br from-cyan-500 to-blue-600">
                <div className="bg-[#10121b] rounded-xl p-4 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                  {/* Background Decoration */}
                  <div className="absolute top-0 right-0 w-10 h-10 bg-cyan-500/10 rounded-bl-full"></div>
                  
                  <div className="p-2 rounded-full bg-cyan-500/10 mb-1">
                    <FiUsers className="text-cyan-400 text-lg" />
                  </div>
                  <p className="text-xl font-black text-white">
                    {teamData?.totalMembers1}
                  </p>
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                    মোট সদস্য 
                  </p>
                </div>
              </div>

              {/* 2b. আজকের মোট আয় (Total Today's Income) */}
              <div className="relative group rounded-xl p-[1px] bg-gradient-to-br from-green-500 to-teal-600">
                <div className="bg-[#10121b] rounded-xl p-4 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                  {/* Background Decoration */}
                  <div className="absolute bottom-0 left-0 w-10 h-10 bg-green-500/10 rounded-tr-full"></div>

                  <div className="p-2 rounded-full bg-green-500/10 mb-1">
                    <FiTrendingUp className="text-green-400 text-lg" />
                  </div>
                  <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-lime-500">
                    ৳{teamData.totalTodayIncome.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                    আজকের আয়
                  </p>
                </div>
              </div>
            </div>
          </div> 
          
          {/* INCOME BREAKDOWN (Level wise) - এই সেকশনেও Background Decoration যোগ করা হলো */}
          <div className="grid grid-cols-3 gap-2">
            {teamData.levels.map(
              (levelData, idx) => {
                const todayIncome = teamData.income.today[`level${idx+1}`] || 0;
                const totalMembers = levelData.members;
                const depositedMembers = levelData.deposited;

                return (
                  <div
                    key={idx}
                    className="bg-[#151825] border relative overflow-hidden rounded-xl p-3 text-center border-cyan-500/30 transition-colors shadow-lg"
                  >
                    {/* Background Decoration for Level Cards */}
                    <div className={`absolute top-0 right-0 w-6 h-6 rounded-bl-lg opacity-10 ${
                        idx === 0 ? 'bg-cyan-400' : 
                        idx === 1 ? 'bg-blue-400' : 'bg-purple-400'
                    }`}></div>

                    <p className="text-[11px] text-gray-400 font-bold uppercase mb-1">
                      লেভেল {idx + 1}
                    </p>
                    <p className="text-[18px] font-bold text-cyan-200">
                      ৳ {todayIncome.toLocaleString("en-IN")}
                    </p>
                    {/* ডিপোজিট/মোট রেফারেল */}
                    <p className="text-[11px] mt-1 text-green-400">
                      ডিপোজিট : <span className=" font-bold">{depositedMembers}</span>/ {totalMembers}
                    </p>
                  </div>
                );
              }
            )}
          </div>

          {/* INVITE SECTION - High Focus (এটি আগের মতোই আছে, এতে ডেকোরেশন ছিল) */}
          <div className="relative rounded-3xl overflow-hidden shadow-[0_0_30px_rgba(124,58,237,0.15)] group">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-900/40 to-fuchsia-900/40"></div>
            <div className="absolute -inset-[1px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 opacity-50 blur-sm"></div>

            <div className="relative bg-[#0f111a] m-[1px] rounded-[22px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-center text-white flex items-center justify-center gap-2">
                <FiAward className="text-yellow-400" /> আমন্ত্রণ জানান এবং আয়
                করুন
              </h2>

              <div className="space-y-3">
                {/* Code Box */}
                <div className="flex items-center justify-between bg-[#080a14] border border-gray-800 p-3 rounded-xl">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-500 font-bold uppercase">
                      রেফার কোড
                    </span>
                    <span className="text-lg font-mono font-bold text-green-400 tracking-wider">
                      {teamData.referralCode}
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      copyToClipboard(teamData.referLink, "অনুলিপন ")
                    }
                    className="p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                  >
                    <FiCopy />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* TEAM LIST SECTION */}
          <div className="bg-[#131520] border border-white/5 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

            {/* Tabs (Updated to show Deposit/Total Count) */}
            <div className="flex bg-[#080a14] p-1.5 rounded-xl mb-6 border border-white/5">
              {teamData.levels.map((level) => (
                <button
                  key={level.level}
                  onClick={() => {
                    setActiveTab(level?.level);
                    setCurrentPage({ ...currentPage, [level?.level]: 1 });
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-300 ${
                    activeTab === level.level
                      ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg"
                      : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  লেভেল {level?.level}
                </button>
              ))}
            </div>

            {/* REFERRAL HISTORY SECTION */}
            <div className="bg-[#131520] border border-white/5 rounded-3xl p-5 shadow-2xl relative overflow-hidden mt-6">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>

              <div className="flex justify-between items-center mb-4 px-1">
                <h4 className="font-bold text-gray-300 flex items-center gap-2">
                  <FiActivity className="text-purple-400" /> রেফারেল হিস্টরি
                </h4>

                <span className="text-sm text-cyan-400">
                  মোট: {" "}
                  {teamData.history.filter((h) => h.level === activeTab).length}
                </span>
              </div>

              {/* History Filter by Active Tab */}
              {teamData?.history?.filter((h) => h.level === activeTab).length >
              0 ? (
                <ul className="space-y-3">
                  {teamData?.history
                    .filter((h) => h.level === activeTab)
                    .slice(0, 15)
                    .map((h, idx) => (
                      <li
                        key={idx}
                        className="flex justify-between items-center bg-[#080a14] p-3 border border-gray-800/50 rounded-xl hover:border-purple-500/30 transition-colors"
                      >
                        {/* Left Side Modified */}
                        <div className="flex flex-col">
                          {/* Masked Mobile Number Added Here */}
                          <span className="text-base font-bold text-gray-200">
                            {maskNumber(h?.mobile)}
                          </span>
                          
                          <div className="flex gap-2 text-[15px] text-gray-500 mt-0.5">
                            <span>Level {h.level}</span>
                            <span className="text-gray-600">|</span>
                            <span className="text-cyan-400 font-bold">
                              রিচার্জ : ৳ {h.deposit}
                            </span>
                          </div>
                        </div>

                        {/* Right */}
                        <div className="text-right">
                          <p className="text-[16px] text-gray-300">
                            কমিশন:
                            <span className="text-green-400 font-bold ml-1">
                              ৳ {h.commission}
                            </span>
                          </p>
                          <p className="text-[10px] text-gray-500">
                            {new Date(h.time).toLocaleString()}
                          </p>
                        </div>
                      </li>
                    ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center h-36 text-gray-500 space-y-2 opacity-50">
                  <FiActivity size={32} />
                  <p className="text-sm">এই লেভেলে কোনো হিস্টরি নেই</p>
                </div>
              )}
            </div>
          </div>

          {/* RULES SECTION */}
          <div className="bg-[#151825] border border-white/5 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-center text-gray-200 mb-6 border-b border-gray-700/50 pb-3">
              রেফারেল কমিশনের নিয়ম
            </h2>
            <div className="space-y-4">
              {[
                {
                  l: "১",
                  p: "২০",
                  d: "সরি রেফারেল (২০%)আপনি যদি X-কে বিনিয়োগের জন্য আমন্ত্রণ জানান, তাদের মোট বিনিয়োগের ২৫% কমিশন হিসেবে সরাসরি আপনার অ্যাকাউন্টে যুক্ত হবে।",
                },
                {
                  l: "২",
                  p: "২",
                  d: "মিক রেফারেল (২%)যদি X অন্য কাউকে (Y) আমন্ত্রণ দেন, Y-এর বিনিয়োগের ১% কমিশন আপনার আয়ে যোগ হবে।",
                },
                {
                  l: "৩",
                  p: "১",
                  d: "তৃতীয় স্তর রেফারেল (১%)যদি Y আরেকজন (Z) কে আমন্ত্রণ দেন, Z-এর বিনিয়োগের ১% আপনার আয় হিসেবে অর্জিত হবে।",
                },
              ].map((rule, idx) => (
                <div key={idx} className="flex gap-4 items-start">
                  <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30 font-bold text-cyan-400 text-sm">
                    L{rule.l}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-200 text-sm">
                      লেভেল {rule.l} –{" "}
                      <span className="text-green-400">{rule.p}%</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                      {rule.d}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}