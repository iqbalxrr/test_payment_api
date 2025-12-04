"use client";
import { useState } from "react";
import { FiCreditCard, FiList } from "react-icons/fi";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

import Swal from "sweetalert2";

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

export default function Withdraw() {
  const [amount, setAmount] = useState("");
  const { user , refreshUser } = useAuth();

  const bankName = user?.bindCard?.bankName || "Set করা হয়নি";
  const bankNumber = user?.bindCard?.number || "Set করা হয়নি";

  const min = 150;
  const max = 20000;

 const handleWithdraw = async () => {
  const amt = Number(amount);

  if (!amt) return Toast.fire({ icon: "error", title: "পরিমান লিখুন!" });

  if (amt < min)
    return Toast.fire({ icon: "error", title: `সর্বনিম্ন ${min} টাকা` });

  if (amt > max)
    return Toast.fire({ icon: "error", title: `সর্বোচ্চ ${max} টাকা` });

  const withdrawAmount = amt;
  const method = bankName;
  const account = bankNumber;

  const res = await fetch("/api/withdraw", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      amount: withdrawAmount,
      method,
      account,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    return Toast.fire({
      icon: "error",
      title: data.error,
    });
  }
  
  

  Toast.fire({
    icon: "success",
    title: "উত্তোলনের আবেদন সফলভাবে জমা হয়েছে!",
  });

  setAmount(""); 
  await refreshUser();
};
  return (
    <div className="max-w-lg mx-auto">
      <header className="sticky top-0 z-50 py-4 bg-gray-900/80 backdrop-blur-sm text-center shadow-lg">
        <p className="text-lg font-semibold">প্রত্যাহার</p>
      </header>

      <div className="max-w-lg mx-auto bg-gray-900 min-h-screen p-4 text-white space-y-4">
        <div className="text-center border border-gray-700 rounded-xl p-4 bg-gray-800 shadow">
          <p className="text-gray-300">প্রত্যাহারযোগ্য ব্যালেন্স</p>
          <p className="text-3xl font-bold text-green-400">
            {" "}
            ৳ {user?.balance}.00
          </p>
        </div>

        <div>
          <p className="mb-1 text-gray-300">আপনার ব্যাংক নাম</p>
          <input
            value={bankName}
            disabled
            className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-gray-300 cursor-not-allowed"
          />
        </div>

        <div>
          <p className="mb-1 text-gray-300">ব্যাংক নাম্বার</p>
          <input
            value={bankNumber}
            disabled
            className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-gray-300 cursor-not-allowed"
          />
        </div>

        <div>
          <p className="mb-1 text-gray-300">টাকার পরিমান</p>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 outline-none text-white"
            placeholder="৳ লিখুন (যেমনঃ 500)"
            type="number"
          />
        </div>

        <button
          onClick={handleWithdraw}
          className="w-full py-3 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold"
        >
          প্রত্যাহার করুন
        </button>

        <Link
          href="/add-bank"
          className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex justify-center items-center gap-2"
        >
          <FiCreditCard size={18} /> ব্যাংক কার্ড বাঁধা
        </Link>

        {/* RULES */}
        <div className="p-4 rounded-xl border border-gray-700 bg-gray-800">
          <p className="font-bold text-gray-200 mb-2">📌 প্রত্যাহার নীতিমালা</p>
          <ul className="text-sm text-gray-300 space-y-1">
            <li>১. সময় 09:00 AM – 6:00 PM</li>
            <li>২. সর্বনিম্ন উত্তোলন 150 টাকা</li>
            <li>৩. সর্বোচ্চ উত্তোলন 20,000 টাকা</li>
            <li>৪. প্রত্যেক ট্রান্স্যাকশনে ফি 10%</li>
            <li>৫. দৈনিক সর্বোচ্চ ৩ বার</li>
            <li>৬. ভুল তথ্য দিলে লেনদেন ব্যর্থ হতে পারে</li>
          </ul>
        </div>

        <Link
          href="/record-history"
          className="flex justify-center w-full py-3 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold items-center gap-2"
        >
          <FiList /> প্রত্যাহার রেকর্ড
        </Link>
      </div>
    </div>
  );
}
