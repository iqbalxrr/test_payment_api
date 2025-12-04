"use client";

import DotsLoader from "@/components/Loader";
import { useState, useEffect } from "react";
import {
  FiUsers,
  FiDollarSign,
  FiChevronLeft,
  FiChevronRight,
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
      title: `${type} কপি হয়েছে!`,
    });
  };

  // LOAD TEAM DATA
  useEffect(() => {
    async function loadTeam() {
      try {
        setListLoading(true);

        const res = await fetch("/api/team");

        if (res.status === 401) {
          // unauthorized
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
      <div className="min-h-screen flex items-center justify-center text-gray-300">
        <DotsLoader />
      </div>
    );
  }

  const activeLevelData = teamData.levels.find((l) => l.level === activeTab);

  const totalPages = Math.ceil(
    activeLevelData.memberList.length / itemsPerPage
  );
  const startIndex = (currentPage[activeTab] - 1) * itemsPerPage;
  const currentMembers = activeLevelData.memberList.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Pagination Component (react-icons)
  const Pagination = ({ level }) => {
    const totalMembers = teamData.levels.find((l) => l.level === level)
      .memberList.length;
    const totalPages = Math.ceil(totalMembers / itemsPerPage);

    if (totalMembers <= itemsPerPage) return null;

    return (
      <div className="flex items-center justify-center gap-4 mt-4">
        {/* Prev Button */}
        <button
          onClick={() =>
            currentPage[level] > 1 &&
            setCurrentPage({ ...currentPage, [level]: currentPage[level] - 1 })
          }
          className={`p-2 rounded-full bg-gray-800 ${
            currentPage[level] === 1 && "opacity-40 cursor-not-allowed"
          }`}
        >
          <FiChevronLeft size={20} />
        </button>

        <span className="px-3 py-1 text-sm bg-gray-800 rounded">
          {currentPage[level]} / {totalPages}
        </span>

        {/* Next Button */}
        <button
          onClick={() =>
            currentPage[level] < totalPages &&
            setCurrentPage({ ...currentPage, [level]: currentPage[level] + 1 })
          }
          className={`p-2 rounded-full bg-gray-800 ${
            currentPage[level] === totalPages && "opacity-40 cursor-not-allowed"
          }`}
        >
          <FiChevronRight size={20} />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-gray-900 text-white p-4 pb-24">
      <div className="">
        <div className="text-center mb-8 pt-4">
          <h1 className="text-3xl font-bold">আমার দল</h1>
        </div>

        {/* STATIC UI */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-[#1c1917]/70 border-l-4 border-[#2899ff] rounded-lg p-4 text-center">
            <FiUsers className="mx-auto text-[#2899ff] mb-2" size={28} />
            <p className="text-3xl font-bold">{teamData.totalMembers}</p>
            <p className="text-sm text-gray-400">মোট সদস্য</p>
          </div>

          <div className="bg-[#1c1917]/70 border-l-4 border-[#2899ff] rounded-lg p-4 text-center">
            <FiDollarSign className="mx-auto text-[#2899ff] mb-2" size={28} />
            <p className="text-3xl font-bold">
              ৳{teamData.totalIncome.toLocaleString("en-IN")}
            </p>
            <p className="text-sm text-gray-400">মোট আয়</p>
          </div>
        </div>

        {/* Income */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {["level1Income", "level2Income", "level3Income"].map((inc, idx) => (
            <div
              key={idx}
              className="bg-[#1c1917]/70 border-l-4 border-[#2899ff] rounded-lg p-3 text-center"
            >
              <p className="text-sm text-gray-400">লেভেল {idx + 1}</p>
              <p className="text-lg font-bold">
                ৳{(teamData.income[inc] || 0).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>

        {/* Invite */}
        <div className="bg-[#1c1917]/70 border-l-4 border-[#2899ff] rounded-lg p-6 mb-8 space-y-4">
          <h2 className="text-xl font-bold text-center text-[#2899ff]">
            আমন্ত্রণ করুন এবং উপার্জন করুন
          </h2>

          <div className="space-y-3">
            <div className="flex justify-between items-center bg-gray-800/50 p-3 rounded-md">
              <span className="text-gray-400">
                কোড:
                <span className="font-bold ml-1">{teamData.referralCode}</span>
              </span>
              <button
                onClick={() => copyToClipboard(teamData.referralCode, "কোড")}
                className="bg-green-500 hover:bg-green-600 px-3 py-1 text-sm rounded-md"
              >
                কপি
              </button>
            </div>

            <div className="flex justify-between items-center bg-gray-800/50 p-3 rounded-md">
              <span className="text-gray-400 truncate">
                লিঙ্ক:
                <span className="font-bold ml-1">{teamData.referralLink}</span>
              </span>
              <button
                onClick={() => copyToClipboard(teamData.referralLink, "লিঙ্ক")}
                className="bg-green-500 hover:bg-green-600 px-3 py-1 text-sm rounded-md"
              >
                কপি
              </button>
            </div>
          </div>
        </div>

        {/* LEVEL TABS */}
        <div className="bg-[#1c1917]/70 border-l-4 border-[#2899ff] rounded-lg p-6 mb-8">
          <div className="flex justify-center bg-gray-800/50 p-1 rounded-full mb-6 max-w-xs mx-auto">
            {teamData.levels.map((level) => (
              <button
                key={level.level}
                onClick={() => {
                  setActiveTab(level.level);
                  setCurrentPage({ ...currentPage, [level.level]: 1 });
                }}
                className={`w-full py-2 text-sm rounded-full transition-all ${
                  activeTab === level.level
                    ? "bg-[#2899ff] text-white shadow-md"
                    : "text-gray-400 hover:bg-gray-700/50"
                }`}
              >
                দল {level.level}
              </button>
            ))}
          </div>

          {/* LIST */}
          <div className="bg-gray-800/50  p-4 rounded-lg min-h-[150px]">
            <div className="flex justify-between mb-4">
              <h4 className="font-semibold text-[#2899ff]">সদস্য তালিকা</h4>

              <div className="text-right">
                <p className="font-bold">
                  {activeLevelData.members}
                  <span className="text-sm text-gray-400 ml-1">জন</span>
                </p>
                <p className="text-xs text-gray-400">
                  কমিশন: {activeLevelData.commission}%
                </p>
              </div>
            </div>

            {listLoading ? (
              <div className="flex items-center justify-center py-6">
                <DotsLoader />
              </div>
            ) : currentMembers.length > 0 ? (
              <>
                <ul className="space-y-2 text-gray-300 max-h-64 overflow-y-auto pr-2">
                  {currentMembers.map((member, i) => (
                    <li
                      key={i}
                      className="flex justify-between bg-gray-900/50 p-2 rounded-md text-sm"
                    >
                      <span>মোবাইল:</span>
                      <span className="font-mono">{member.phone}</span>
                    </li>
                  ))}
                </ul>

                <Pagination level={activeTab} />
              </>
            ) : (
              <p className="text-gray-400 text-sm text-center py-4">
                এই লেভেলে কোনো সদস্য নেই।
              </p>
            )}
          </div>
        </div>

        {/* RULES */}
        <div className="bg-[#1c1917]/70 border border-[#2899ff]/80 rounded-lg p-6 space-y-4 text-gray-300">
          <h2 className="text-xl font-bold mb-4 text-center text-[#2899ff]">
            রেফারেল কমিশনের নিয়ম
          </h2>

          <ul className="space-y-3">
            <li>
              <h3 className="font-bold">লেভেল ১ – ২৫%</h3>
              <p className="text-sm">সরাসরি রেফার করা সদস্য থেকে ২৫% কমিশন। </p>
            </li>

            <li>
              <h3 className="font-bold">লেভেল ২ – ১%</h3>
              <p className="text-sm">
                আপনার রেফার করা ইউজার যাকে রেফার করবে — তার থেকে ১%।
              </p>
            </li>

            <li>
              <h3 className="font-bold">লেভেল ৩ – ১%</h3>
              <p className="text-sm">
                লেভেল ২-এর রেফারকৃত সদস্য থেকে ১% কমিশন।
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
