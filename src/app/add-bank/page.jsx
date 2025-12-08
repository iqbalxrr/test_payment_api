
"use client";

import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { FiCreditCard, FiLock, FiCheckCircle, FiAlertTriangle, FiUser, FiHash, FiSend } from "react-icons/fi";
import Link from "next/link";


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

export default function BindCard() {
  const { user, refreshUser , loading} = useAuth();

  /* ---------- Auto Redirect ---------- */
  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);
  
  // Check if card is already bound
  const binded = user?.bindCard?.number ? true : false;
  const boundBank = user?.bindCard?.bankName;

  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [bankName, setBankName] = useState(boundBank || "bKash");

  const handleSubmit = async () => {
    if (binded) return; // Should not happen if button is disabled, but for safety.

    if (!name || !number || !bankName) {
      return Toast.fire({
        icon: "error",
        title: "সব ফিল্ড পূরণ করুন!",
      });
    }

    // Basic validation check (Mobile number length, etc.)
    if (number.length < 10 || isNaN(Number(number))) {
        return Toast.fire({
            icon: "error",
            title: "সঠিক অ্যাকাউন্ট নাম্বার দিন!",
        });
    }

    const res = await fetch("/api/bindcard", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, number, bankName }),
    });

    const data = await res.json();

    if (data.ok) {
      Toast.fire({
        icon: "success",
        title: "সফলভাবে সংরক্ষণ করা হয়েছে!",
      });

      // Refetch user data to update the UI
      await refreshUser(); 

      // Clear the form fields after successful binding
      setName("");
      setNumber("");
      
    } else {
      Toast.fire({
        icon: "error",
        title: data.error || "ত্রুটি! আবার চেষ্টা করুন।",
      });
    }
  };

  return (
    <div className="  font-sans relative overflow-x-hidden text-white">
      

      <div className="max-w-lg mx-auto bg-color min-h-screen  relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
            <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-500 tracking-wider">
               ব্যাংক কার্ড বাঁধা
            </h1>
        </header>

        <div className="p-5 space-y-6">

            {/* STATUS CARD (Binding Status) */}
            <div className={`rounded-2xl p-5 ${binded 
                ? 'bg-green-600/10 border border-green-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                : 'bg-cyan-600/10 border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
            }`}>
                <div className="flex items-center gap-3">
                    {binded 
                        ? <FiCheckCircle size={24} className="text-green-400 shrink-0" /> 
                        : <FiAlertTriangle size={24} className="text-cyan-400 shrink-0" />
                    }
                    <div>
                        <p className="font-bold text-lg">
                            {binded ? "কার্ড সফলভাবে বাঁধা হয়েছে!" : "কার্ড যোগ করুন"}
                        </p>
                        <p className={`text-sm ${binded ? 'text-green-300' : 'text-cyan-300'}`}>
                            {binded ? `বাঁধা হয়েছে: ${boundBank} - ${user?.bindCard?.number}` : "উত্তোলনের জন্য যেকোনো একটি পদ্ধতি যোগ করুন।"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Form Fields */}
            <div className={`space-y-4 ${binded ? 'opacity-60 pointer-events-none' : ''}`}>

                <div className="text-sm font-bold text-gray-300">
                    <FiCreditCard className="inline mr-2 text-cyan-400" />পেমেন্ট মেথড নির্বাচন করুন:
                </div>

                {/* Select bKash / Nagad */}
                <div className="flex items-center justify-between gap-4">
                    {['bKash', 'Nagad'].map((bank) => (
                        <div
                            key={bank}
                            onClick={() => !binded && setBankName(bank)}
                            className={`flex flex-col items-center justify-center w-full py-4 rounded-xl cursor-pointer transition-all border-2
                                ${bankName === bank 
                                    ? "bg-gradient-to-r from-green-500/20 to-cyan-500/20 border-green-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                                    : "bg-[#12141e] border-white/10 hover:border-gray-500/50"
                                }`}
                        >
                            <input
                                type="radio"
                                name="bank"
                                checked={bankName === bank}
                                disabled={binded}
                                onChange={() => setBankName(bank)}
                                className="hidden"
                            />
                            <p className="font-black text-xl tracking-wider">{bank}</p>
                            <span className="text-xs text-gray-400">Mobile Banking</span>
                        </div>
                    ))}
                </div>

                {/* Name input */}
                <div className="relative">
                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                        disabled={binded}
                        className="w-full pl-12 pr-4 py-4 rounded-xl bg-[#0f111a] border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all shadow-inner"
                        placeholder="প্রাপক নাম (কার্ডধারীর নাম)"
                        value={binded && user?.bindCard?.name ? user.bindCard.name : name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                {/* Number input */}
                <div className="relative">
                    <FiHash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                        disabled={binded}
                        className="w-full pl-12 pr-4 py-4 rounded-xl bg-[#0f111a] border border-white/10 text-white placeholder-gray-600 font-mono text-lg focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all shadow-inner"
                        placeholder="একাউন্ট নম্বর"
                        type="number"
                        value={binded && user?.bindCard?.number ? user.bindCard.number : number}
                        onChange={(e) => setNumber(e.target.value)}
                    />
                </div>

                {/* Submit Button */}
                <button
                    disabled={binded}
                    onClick={handleSubmit}
                    className={`relative w-full group/btn overflow-hidden rounded-xl py-4 transition-all duration-300 mt-6 ${
                        binded
                            ? "bg-[#1a1d2d] text-gray-500 cursor-not-allowed border border-white/10"
                            : "bg-gradient-to-r from-green-600 to-cyan-600 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
                    }`}
                >
                    <div className="flex items-center justify-center gap-2 font-bold text-lg text-white relative z-10">
                        {binded ? (
                            <>
                                <FiLock /> আগেই বাঁধা হয়েছে
                            </>
                        ) : (
                            <>
                                সংরক্ষণ করুন <FiSend />
                            </>
                        )}
                    </div>
                    {/* Shine Animation */}
                    {!binded && (
                        <div className="absolute top-0 -left-[100%] h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-all duration-700 group-hover/btn:left-[100%]"></div>
                    )}
                </button>
            </div>
            
            {/* Note Section */}
            <div className="text-center pt-4 text-xs text-gray-500">
                <p>* একবার কার্ড বাঁধলে তা পরিবর্তন করা সম্ভব নয়।</p>
                <Link href="/my-profile" className="text-cyan-400 hover:text-cyan-300 underline mt-1 block">
                    প্রোফাইলে ফিরে যান
                </Link>
            </div>
        </div>
      </div>
    </div>
  );
}