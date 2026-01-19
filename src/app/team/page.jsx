"use client";

import { useQuery } from "@tanstack/react-query";
import DotsLoader from "@/components/Loader";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import {
  FiUsers,
  FiDollarSign,
  FiCopy,
  FiAward,
  FiActivity,
  FiTrendingUp,
} from "react-icons/fi";
import Swal from "sweetalert2";
import api from "@/lib/axios";

// Fetcher function using Axios
const fetchTeamData = async () => {
  const response = await api.get("/team");
  return response.data;
};

const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

export default function MyTeam() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState(1);

  // TanStack Query replacement for SWR
  const { data: resData, isLoading } = useQuery({
    queryKey: ["team", user?._id], // Include user ID in key to invalidate on user change
    queryFn: fetchTeamData,
    enabled: !!user, // Only fetch if user extends
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
    retry: true,
  });

  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);

  const copyToClipboard = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    Toast.fire({
      icon: "success",
      title: `${type} কপি হয়েছে!`,
    });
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

  if (!teamData) return <DotsLoader />;

  return (
    <div className="min-h-screen text-white font-sans overflow-x-hidden">
      <div className="max-w-lg mx-auto bg-color pb-30 z-10">
        {/* HEADER */}
        <header className="sticky top-0 z-50 bg-color backdrop-blur-xl border-b border-white/10 shadow-lg py-4 mb-6">
          <h1 className="text-center text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-violet-600 drop-shadow-lg">
            আমার টিম
          </h1>
        </header>

        <div className="px-4 space-y-6">
          {/* TOP STATS CARDS */}
          <div className="space-y-4">
            <div className="relative group rounded-2xl p-[1.5px] bg-gradient-to-br from-yellow-400 via-orange-500 to-red-600 shadow-xl">
              <div className="bg-[#10121b] rounded-2xl p-5 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div className="p-3 rounded-full bg-yellow-500/10 mb-2">
                  <FiDollarSign className="text-yellow-400 text-2xl" />
                </div>
                <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 mb-1">
                  ৳{(totalreferIncome || 0).toLocaleString("en-IN")}
                </p>
                <p className="text-sm text-gray-300 font-extrabold uppercase tracking-widest">
                  মোট লাইফটাইম আয়
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="relative group rounded-xl p-[1px] bg-gradient-to-br from-cyan-500 to-blue-600">
                <div className="bg-[#10121b] rounded-xl p-4 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                  <FiUsers className="text-cyan-400 text-lg mb-1" />
                  <p className="text-xl font-black text-white">
                    {(teamData?.counts?.level1 || 0) + 
                     (teamData?.counts?.level2 || 0) + 
                     (teamData?.counts?.level3 || 0) +
                     (teamData?.counts?.level4 || 0) + 
                     (teamData?.counts?.level5 || 0)}
                  </p>
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                    মোট সদস্য
                  </p>
                </div>
              </div>

              <div className="relative group rounded-xl p-[1px] bg-gradient-to-br from-green-500 to-teal-600">
                <div className="bg-[#10121b] rounded-xl p-4 h-full flex flex-col items-center justify-center text-center relative overflow-hidden">
                  <FiTrendingUp className="text-green-400 text-lg mb-1" />
                  <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-lime-500">
                    ৳
                    {(teamData?.income?.totalToday || 0).toLocaleString(
                      "en-IN"
                    )}
                  </p>
                  <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                    আজকের আয়
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* INCOME BREAKDOWN (Level wise - Total Income) */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5].map((l) => {
              // এখানে পরিবর্তন করা হয়েছে: today এর বদলে মোট ইনকাম নেওয়া হয়েছে
              const levelTotalInc = teamData?.income[`level${l}Income`] || 0;
              const totalM = teamData?.counts[`level${l}`] || 0;
              const depM = teamData?.counts?.deposited[`level${l}`] || 0;

              return (
                <div
                  key={l}
                  className="bg-[#151825] border relative overflow-hidden rounded-xl p-3 text-center border-cyan-500/30 shadow-lg"
                >
                  <p className="text-[11px] text-gray-400 font-bold uppercase mb-1">
                    লেভেল {l}
                  </p>
                  <p className="text-[18px] font-bold text-cyan-200">
                    ৳{levelTotalInc.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] mt-1 text-green-400">
                    ডিপোজিট : <span className="font-bold">{depM}</span>/{" "}
                    {totalM}
                  </p>
                </div>
              );
            })}
          </div>

          {/* INVITE SECTION (Rest of the code remains same) */}
          <div className="relative rounded-3xl overflow-hidden shadow-lg group">
            <div className="relative bg-[#0f111a] m-[1px] rounded-[22px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-center text-white flex items-center justify-center gap-2">
                <FiAward className="text-yellow-400" /> আমন্ত্রণ জানান এবং আয়
                করুন
              </h2>
              <div className="flex items-center justify-between bg-[#080a14] border border-gray-800 p-3 rounded-xl">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-500 font-bold uppercase">
                    রেফার কোড
                  </span>
                  <span className="text-lg font-mono font-bold text-green-400 tracking-wider">
                    {user?.referCode || "..."}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(teamData?.referLink, "লিঙ্ক")}
                  className="p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  <FiCopy />
                </button>
              </div>
            </div>
          </div>

          {/* TEAM LIST SECTION */}
          <div className="bg-[#131520] border border-white/5 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
            <div className="flex bg-[#080a14] p-1.5 rounded-xl mb-6 border border-white/5 overflow-x-auto">
              {[1, 2, 3, 4, 5].map((l) => (
                <button
                  key={l}
                  onClick={() => setActiveTab(l)}
                  className={`flex-1 py-2.5 text-xs font-bold uppercase rounded-lg transition-all ${
                    activeTab === l
                      ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg"
                      : "text-gray-500"
                  }`}
                >
                  লেভেল {l}
                </button>
              ))}
            </div>

            <h4 className="font-bold text-gray-300 flex items-center gap-2 mb-4 px-1">
              <FiActivity className="text-purple-400" /> রেফারেল হিস্টরি
            </h4>

            <div className="max-h-[420px] overflow-y-auto pr-1 hide-scrollbar">
              {teamData.history.filter((h) => h.level === activeTab).length >
              0 ? (
                <ul className="space-y-3">
                  {teamData.history
                    .filter((h) => h.level === activeTab)
                    .map((h, idx) => (
                      <li
                        key={idx}
                        className="flex justify-between items-center bg-[#080a14] p-3 border border-gray-800/50 rounded-xl"
                      >
                        <div className="flex flex-col">
                          <span className="text-base font-bold text-gray-200">
                            {maskNumber(h?.mobile)}
                          </span>
                          <span className="text-cyan-400 text-xs font-bold mt-0.5">
                            রিচার্জ : ৳ {h.deposit}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="text-green-400 font-bold">
                            ৳ {h.commission}
                          </p>
                          <p className="text-[10px] text-gray-500">
                            {new Date(h.time).toLocaleString()}
                          </p>
                        </div>
                      </li>
                    ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center h-36 text-gray-500 opacity-50">
                  <FiActivity size={32} />
                  <p className="text-sm">এই লেভেলে কোনো হিস্টরি নেই</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}