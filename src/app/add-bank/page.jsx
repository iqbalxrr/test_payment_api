"use client";

import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { 
  FiCreditCard, FiCheckCircle, FiAlertTriangle, FiUser, 
  FiHash, FiSend, FiEdit3 
} from "react-icons/fi";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

// Toast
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

const submitBindCard = async (data) => {
    const response = await api.post("/bindcard/edit", data);
    return response.data;
};

export default function BindCard() {
  const { user, refreshUser, loading } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);

  // Check if already binded
  const binded = !!user?.bindCard?.number;

  const [name, setName] = useState(user?.bindCard?.name || "");
  const [number, setNumber] = useState(user?.bindCard?.number || "");
  const [bankName, setBankName] = useState(user?.bindCard?.bankName || "bKash");

  const mutation = useMutation({
      mutationFn: submitBindCard,
      onSuccess: async (data, variables) => {
          if (data.ok) {
            Toast.fire({
                icon: "success",
                title: binded ? "সফলভাবে আপডেট হয়েছে!" : "সফলভাবে সংরক্ষণ করা হয়েছে!",
            });
            await refreshUser();
            queryClient.invalidateQueries(["user"]);
          } else {
             Toast.fire({ icon: "error", title: data.error || "ত্রুটি!" });
          }
      },
      onError: (error) => {
         const errorMessage = error.response?.data?.error || "ত্রুটি!";
          Toast.fire({ icon: "error", title: errorMessage });
      }
  });

  // Submit
  const handleSubmit = async () => {
    if (!name || !number || !bankName) {
      return Toast.fire({ icon: "error", title: "সব ফিল্ড পূরণ করুন!" });
    }

    if (number.length < 10 || isNaN(Number(number))) {
      return Toast.fire({ icon: "error", title: "সঠিক অ্যাকাউন্ট নাম্বার দিন!" });
    }

    mutation.mutate({ name, number, bankName });
  };

  return (
    <div className="font-sans relative overflow-x-hidden text-slate-800 bg-white min-h-screen">
      <div className="max-w-lg mx-auto bg-white min-h-screen relative z-10">

        <header className="sticky top-0 z-50 py-3 bg-white border-b border-gray-100 shadow-sm text-center">
          <h1 className="text-xl font-black text-slate-800 tracking-tight"> 
            ব্যাংক কার্ড {binded ? "আপডেট" : "বাঁধা"}
          </h1>
        </header>

        <div className="p-5 space-y-6">

          {/* STATUS CARD */}
          <div className={`rounded-[2.5rem] p-8 border ${binded 
            ? "bg-blue-50/50 border-blue-100 shadow-xl shadow-blue-50" 
            : "bg-orange-50/50 border-orange-100 shadow-xl shadow-orange-50"
          } transition-all duration-500`}>
            <div className="flex items-center gap-5">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-sm ${binded ? "bg-white border-blue-100 text-[#4A90E2]" : "bg-white border-orange-100 text-orange-400"}`}>
                {binded 
                  ? <FiCheckCircle size={28}/>
                  : <FiAlertTriangle size={28} className="animate-pulse"/>
                }
              </div>
              <div>
                <p className="font-black text-xl tracking-tight text-slate-800">
                  {binded ? "কার্ড বাঁধা আছে" : "কার্ড যোগ করুন"}
                </p>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mt-1">
                  {binded 
                    ? `${user?.bindCard?.bankName} • ${user?.bindCard?.number}` 
                    : "উত্তোলনের জন্য একটি পেমেন্ট মেথড নির্বাচন করুন"
                  }
                </p>
              </div>
            </div>
          </div>

          {/* —— Form —— */}
          <div className="space-y-4">

            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4A90E2] px-2 mb-2">
              <FiCreditCard className="inline mr-2" size={14}/> পেমেন্ট মেথড নির্বাচন করুন
            </p>

            {/* Bank Select */}
            <div className="flex items-center justify-between gap-4">
              {["bKash", "Nagad"].map((bank) => (
                <div
                  key={bank}
                  onClick={() => setBankName(bank)}
                  className={`flex flex-col items-center w-full py-5 rounded-[1.5rem] cursor-pointer border-2 transition-all duration-300
                    ${bankName === bank 
                      ? "bg-white border-[#4A90E2] shadow-xl shadow-blue-50" 
                      : "bg-slate-50 border-gray-100 hover:border-gray-300"
                    }`}
                >
                  <p className={`font-black text-xl tracking-tighter ${bankName === bank ? "text-[#4A90E2]" : "text-slate-400"}`}>{bank}</p>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 mt-1">Mobile Banking</span>
                </div>
              ))}
            </div>

            {/* Name */}
            <div className="relative group">
              <FiUser className="absolute left-5 top-1/2 -translate-y-1/2 text-[#4A90E2] group-focus-within:scale-110 transition-transform"/>
              <input
                className="w-full pl-14 pr-6 py-5 rounded-[1.5rem] bg-slate-50 border border-gray-100 focus:bg-white focus:border-[#4A90E2] focus:ring-4 focus:ring-blue-50 outline-none font-bold text-sm tracking-tight transition-all"
                placeholder="প্রাপক নাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* Number */}
            <div className="relative group">
              <FiHash className="absolute left-5 top-1/2 -translate-y-1/2 text-[#4A90E2] group-focus-within:scale-110 transition-transform"/>
              <input
                className="w-full pl-14 pr-6 py-5 rounded-[1.5rem] bg-slate-50 border border-gray-100 focus:bg-white focus:border-[#4A90E2] focus:ring-4 focus:ring-blue-50 outline-none font-bold text-sm tracking-tight transition-all"
                placeholder="একাউন্ট নম্বর"
                type="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
            </div>

            {/* Button */}
            <button
              onClick={handleSubmit}
              disabled={mutation.isPending}
              className="w-full py-5 bg-gradient-to-br from-[#4A90E2] to-[#2C3E50] text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-blue-100 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 mt-4"
            >
              {mutation.isPending ? "অপেক্ষা করুন..." : (binded ? (
                <> আপডেট করুন <FiEdit3 size={18}/> </>
              ) : (
                <> সংরক্ষণ করুন <FiSend size={18}/> </>
              ))}
            </button>
          </div>

          <div className="text-center pt-8">
            <Link href="/my-profile" className="text-xs font-black uppercase tracking-widest text-[#4A90E2] hover:underline opacity-60">প্রোফাইলে ফিরে যান</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
