"use client";

import DotsLoader from "@/components/Loader";
import { useState, useEffect } from "react";
import {
  FiUsers,
  FiDollarSign,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiAward,
  FiActivity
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

export default function MyTeam() {
  const [activeTab, setActiveTab] = useState(1);
  const [teamData, setTeamData] = useState(null);
  const [listLoading, setListLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState({
    1: 1,
    2: 1,
    3: 1,
  });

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

        if (!data.ok) {
          Toast.fire({ icon: "error", title: "ডেটা লোড ব্যর্থ!" });
        } else {
          setTeamData({
            totalMembers:
              data?.counts.level1 + data?.counts.level2 + data?.counts.level3,
            totalIncome:
              (data?.income.level1Income || 0) +
              (data?.income.level2Income || 0) +
              (data?.income.level3Income || 0),
            referralCode: data?.referCode,
            referralLink: data?.referralLink,
            income: data.income,
            levels: [
              {
                level: 1,
                members: data.counts.level1,
                commission: 25,
                memberList: data.team.level1.map((u) => ({
                  phone: u.mobile,
                })),
              },
              {
                level: 2,
                members: data.counts.level2,
                commission: 1,
                memberList: data.team.level2.map((u) => ({
                  phone: u.mobile,
                })),
              },
              {
                level: 3,
                members: data.counts.level3,
                commission: 1,
                memberList: data.team.level3.map((u) => ({
                  phone: u.mobile,
                })),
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

  if (!teamData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080a14]">
        <DotsLoader />
      </div>
    );
  }

  const activeLevelData = teamData.levels.find((l) => l.level === activeTab);
  const totalPages = Math.ceil(activeLevelData.memberList.length / itemsPerPage);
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
    <div className="min-h-screen text-white font-sans relative overflow-x-hidden">
      

      <div className="max-w-lg mx-auto bg-color pb-30 relative z-10">
        {/* HEADER */}
        <header className="sticky top-0 z-50 bg-color backdrop-blur-xl border-b border-white/10 shadow-lg py-4 mb-6">
             <h1 className="text-center text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 drop-shadow-lg">
                আমার টিম
             </h1>
        </header>

        <div className="px-5 space-y-6">
            {/* TOP STATS CARDS */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative group rounded-2xl p-[1px] bg-gradient-to-br from-cyan-500 to-blue-600">
                <div className="bg-[#10121b] rounded-2xl p-4 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/10 rounded-bl-full"></div>
                   <div className="p-3 rounded-full bg-cyan-500/10 mb-2">
                      <FiUsers className="text-cyan-400 text-xl" />
                   </div>
                   <p className="text-3xl font-black text-white">{teamData.totalMembers}</p>
                   <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">মোট সদস্য</p>
                </div>
              </div>

              <div className="relative group rounded-2xl p-[1px] bg-gradient-to-br from-purple-500 to-pink-600">
                <div className="bg-[#10121b] rounded-2xl p-4 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/10 rounded-bl-full"></div>
                   <div className="p-3 rounded-full bg-purple-500/10 mb-2">
                      <FiDollarSign className="text-purple-400 text-xl" />
                   </div>
                   <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500">
                     ৳{teamData.totalIncome.toLocaleString("en-IN")}
                   </p>
                   <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">মোট আয়</p>
                </div>
              </div>
            </div>

            {/* INCOME BREAKDOWN */}
            <div className="grid grid-cols-3 gap-3">
              {["level1Income", "level2Income", "level3Income"].map((inc, idx) => (
                <div
                  key={idx}
                  className="bg-[#151825] border border-white/5 rounded-xl p-3 text-center hover:border-cyan-500/30 transition-colors shadow-lg"
                >
                  <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">লেভেল {idx + 1}</p>
                  <p className="text-sm font-bold text-cyan-100">
                    ৳{(teamData.income[inc] || 0).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>

            {/* INVITE SECTION - High Focus */}
            <div className="relative rounded-3xl overflow-hidden shadow-[0_0_30px_rgba(124,58,237,0.15)] group">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-900/40 to-fuchsia-900/40"></div>
              <div className="absolute -inset-[1px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 opacity-50 blur-sm"></div>
              
              <div className="relative bg-[#0f111a] m-[1px] rounded-[22px] p-6 space-y-4">
                  <h2 className="text-lg font-bold text-center text-white flex items-center justify-center gap-2">
                     <FiAward className="text-yellow-400" /> আমন্ত্রণ জানান এবং আয় করুন
                  </h2>

                  <div className="space-y-3">
                    {/* Code Box */}
                    <div className="flex items-center justify-between bg-[#080a14] border border-gray-800 p-3 rounded-xl">
                       <div className="flex flex-col">
                          <span className="text-[10px] text-gray-500 font-bold uppercase">রেফার কোড</span>
                          <span className="text-lg font-mono font-bold text-green-400 tracking-wider">{teamData.referralCode}</span>
                       </div>
                       <button
                         onClick={() => copyToClipboard(teamData.referralCode, "কোড")}
                         className="p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                       >
                         <FiCopy />
                       </button>
                    </div>

                    {/* Link Box */}
                    <div className="flex items-center justify-between bg-[#080a14] border border-gray-800 p-3 rounded-xl">
                       <div className="flex flex-col w-[80%]">
                          <span className="text-[10px] text-gray-500 font-bold uppercase">রেফার লিংক</span>
                          <span className="text-xs text-gray-300 truncate font-mono">{teamData.referralLink}</span>
                       </div>
                       <button
                         onClick={() => copyToClipboard(teamData.referralLink, "লিংক")}
                         className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shadow-[0_0_15px_rgba(37,99,235,0.4)]"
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
                
                {/* Tabs */}
                <div className="flex bg-[#080a14] p-1.5 rounded-xl mb-6 border border-white/5">
                    {teamData.levels.map((level) => (
                    <button
                        key={level.level}
                        onClick={() => {
                          setActiveTab(level.level);
                          setCurrentPage({ ...currentPage, [level.level]: 1 });
                        }}
                        className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wide rounded-lg transition-all duration-300 ${
                        activeTab === level.level
                            ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg"
                            : "text-gray-500 hover:text-gray-300"
                        }`}
                    >
                        লেভেল {level.level}
                    </button>
                    ))}
                </div>

                {/* List Header */}
                <div className="flex justify-between items-end mb-4 px-1">
                   <h4 className="font-bold text-white flex items-center gap-2">
                     <FiActivity className="text-cyan-400" /> সদস্য তালিকা
                   </h4>
                   <div className="text-right">
                      <p className="text-2xl font-black text-white leading-none">{activeLevelData.members}</p>
                      <p className="text-[10px] text-gray-400 uppercase">কমিশন: <span className="text-green-400">{activeLevelData.commission}%</span></p>
                   </div>
                </div>

                {/* List Body */}
                <div className="min-h-[200px]">
                    {listLoading ? (
                        <div className="flex items-center justify-center h-40">
                            <DotsLoader />
                        </div>
                    ) : currentMembers.length > 0 ? (
                        <>
                           <ul className="space-y-2.5">
                              {currentMembers.map((member, i) => (
                                <li
                                    key={i}
                                    className="flex justify-between items-center bg-[#080a14] border border-gray-800/50 p-3 rounded-xl hover:border-cyan-500/30 transition-colors group"
                                >
                                    <div className="flex items-center gap-3">
                                       <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-xs font-bold text-gray-400 group-hover:text-white transition-colors">
                                          {startIndex + i + 1}
                                       </div>
                                       <span className="text-gray-400 text-xs">ইউজার আইডি</span>
                                    </div>
                                    <span className="font-mono font-bold text-cyan-100 tracking-wider">
                                       {member.phone}
                                    </span>
                                </li>
                              ))}
                           </ul>
                           <Pagination level={activeTab} />
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-40 text-gray-500 space-y-2 opacity-50">
                            <FiUsers size={32} />
                            <p className="text-sm">এই লেভেলে কোনো সদস্য নেই</p>
                        </div>
                    )}
                </div>
            </div>

            {/* RULES SECTION */}
            <div className="bg-[#151825] border border-white/5 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-center text-gray-200 mb-6 border-b border-gray-700/50 pb-3">
                   রেফারেল কমিশনের নিয়ম
                </h2>
                <div className="space-y-4">
                   {[
                     { l: '১', p: '২৫', d: 'সরাসরি রেফার করা সদস্য থেকে ২৫% কমিশন।' },
                     { l: '২', p: '১', d: 'আপনার রেফার করা ইউজার যাকে রেফার করবে — তার থেকে ১%।' },
                     { l: '৩', p: '১', d: 'লেভেল ২-এর রেফারকৃত সদস্য থেকে ১% কমিশন।' }
                   ].map((rule, idx) => (
                     <div key={idx} className="flex gap-4 items-start">
                        <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30 font-bold text-cyan-400 text-sm">
                           L{rule.l}
                        </div>
                        <div>
                           <h3 className="font-bold text-gray-200 text-sm">লেভেল {rule.l} – <span className="text-green-400">{rule.p}%</span></h3>
                           <p className="text-xs text-gray-400 mt-1 leading-relaxed">{rule.d}</p>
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