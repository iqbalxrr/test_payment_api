"use client";

import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { 
  FiCreditCard, FiCheckCircle, FiAlertTriangle, FiUser, 
  FiHash, FiSend, FiEdit3, FiChevronDown, FiX
} from "react-icons/fi";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

const submitBindCard = async (data) => {
    const response = await api.post("/bindcard/edit", data);
    return response.data;
};

export default function BindCard() {
  const { user, refreshUser, loading } = useAuth();
  const queryClient = useQueryClient();
  const [showBankModal, setShowBankModal] = useState(false);
  const { alerts, removeAlert, success, error } = useCustomAlert();

  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/signin";
    }
  }, [loading, user]);

  // Check if already binded
  const binded = !!user?.bindCard?.number;

  const [name, setName] = useState(user?.bindCard?.name || "");
  const [number, setNumber] = useState(user?.bindCard?.number || "");
  const [bankName, setBankName] = useState(user?.bindCard?.bankName || "");

  const mutation = useMutation({
      mutationFn: submitBindCard,
      onSuccess: async (data, variables) => {
          if (data.ok) {
            success(binded ? "সফলভাবে আপডেট হয়েছে!" : "সফলভাবে সংরক্ষণ করা হয়েছে!");
            await refreshUser();
            queryClient.invalidateQueries(["user"]);
          } else {
             error(data.error || "ত্রুটি!");
          }
      },
      onError: (error) => {
         const errorMessage = error.response?.data?.error || "ত্রুটি!";
          error(errorMessage);
      }
  });

  // Submit
  const handleSubmit = async () => {
    if (!name || !number || !bankName) {
      return error("সব ফিল্ড পূরণ করুন!");
    }

    if (number.length < 10 || isNaN(Number(number))) {
      return error("সঠিক অ্যাকাউন্ট নাম্বার দিন!");
    }

    mutation.mutate({ name, number, bankName });
  };

  const handleBankSelect = (bank) => {
    setBankName(bank);
    setShowBankModal(false);
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto font-sans relative overflow-x-hidden bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
      <div className="pb-24 relative z-10">

        {/* HEADER */}
        <header className="pt-10 pb-6 px-5">
          <h1 className="text-sm font-black text-white text-center"> 
            ব্যাংক কার্ড বাঁধাই
          </h1>
        </header>

        <div className="px-5 space-y-4">

          {/* Name Input */}
          <div>
            <label className="text-xs text-slate-800 mb-2 block font-medium px-1">
              অ্যাকাউন্ট হোল্ডারের নাম
            </label>
            <input
              className="w-full px-4 py-3.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-medium text-sm placeholder-slate-400 focus:outline-none focus:border-blue-500 transition"
              placeholder="নাম লিখুন"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Bank Selection - Click to Open Modal */}
          <div>
            <label className="text-xs text-slate-800 mb-2 block font-medium px-1">
              ব্যাংক নির্বাচন করুন
            </label>
            <button
              onClick={() => setShowBankModal(true)}
              className="w-full px-4 py-3.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-medium text-sm text-left focus:outline-none focus:border-blue-500 transition flex items-center justify-between"
            >
              <span className={bankName ? "text-slate-800" : "text-slate-400"}>
                {bankName || "ব্যাংক সিলেক্ট করুন"}
              </span>
              <FiChevronDown className="text-slate-400" size={18} />
            </button>
          </div>

          {/* Number Input */}
          <div>
            <label className="text-xs text-slate-800 mb-2 block font-medium px-1">
              অ্যাকাউন্ট নম্বর
            </label>
            <input
              className="w-full px-4 py-3.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-medium text-sm placeholder-slate-400 focus:outline-none focus:border-blue-500 transition"
              placeholder="নম্বর লিখুন"
              type="number"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
          </div>

          {/* Info Text */}
          <div className="bg-blue-50/50 backdrop-blur-sm rounded-lg p-4 border border-blue-100">
            <p className="text-xs text-blue-800 leading-relaxed font-medium">
              অনুগ্রহ করে নিশ্চিত করুন যে আপনি যে নম্বরটি প্রবেশ করছেন তা সঠিক অ্যাকাউন্ট নম্বর, যা সাধারণত বিশুদ্ধ সংখ্যা। প্রতিটি শুধুমাত্র অ্যাকাউন্ট নম্বর থেকে টাকা তোলা সম্ভব করে, অন্য যেকোনো নম্বরে ব্যালেন্স দেখানো হবে কিন্তু তোলা হবে না।
            </p>
            <p className="text-xs text-blue-800 leading-relaxed font-medium mt-3">
              অনুগ্রহ করে ব্যাংক অ্যাকাউন্টের তথ্য সঠিকভাবে চেইন করুন। তথ্য ত্রুটির কারণে মূলধন উত্তোলন ক্ষতিগ্রস্ত হলে আমরা দায়ী থাকবো না
            </p>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className={`w-full py-4 rounded-lg font-bold text-sm transition-all shadow-lg active:scale-95 flex items-center justify-center gap-3 ${
              mutation.isPending
                ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600 text-white"
            }`}
          >
            {mutation.isPending ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                অপেক্ষা করুন...
              </>
            ) : (
              <>জমা দিন</>
            )}
          </button>
        </div>
      </div>

      {/* Bank Selection Modal - Bottom Sheet */}
      {showBankModal && (
        <div className="fixed max-w-lg mx-auto inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 backdrop-blur-sm"
            onClick={() => setShowBankModal(false)}
          ></div>
          
          {/* Modal Content */}
          <div className="relative pb-20 w-full max-w-lg bg-white rounded-t-3xl shadow-2xl animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">ব্যাংক সিলেক্ট করুন</h3>
              <button
                onClick={() => setShowBankModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition"
              >
                <FiX className="text-slate-600" size={18} />
              </button>
            </div>
            
            {/* Bank Options - Scrollable Picker */}
            <div className="relative h-36 overflow-hidden">
              {/* Selection Indicator - Center Line */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-12 bg-blue-100/30  pointer-events-none z-10"></div>
              
              {/* Scrollable List */}
              <div 
                className="h-full overflow-y-scroll snap-y snap-mandatory px-5"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                onScroll={(e) => {
                  const scrollTop = e.target.scrollTop;
                  const itemHeight = 48; // h-12 = 48px
                  const index = Math.round(scrollTop / itemHeight);
                  const banks = ["BKash", "NAGAD"];
                  if (banks[index]) {
                    setBankName(banks[index]);
                  }
                }}
              >
                {/* Top Padding */}
                <div className="h-[calc(50%-24px)]"></div>
                
                {/* Bank Items */}
                {["BKash", "NAGAD"].map((bank, index) => (
                  <div
                    key={bank}
                    className="h-12 flex items-center justify-center snap-center relative z-20"
                  >
                    <span className={`font-black text-lg transition-all ${
                      bankName === bank
                        ? "text-slate-800 scale-110"
                        : "text-slate-300 scale-90"
                    }`}>
                      {bank}
                    </span>
                  </div>
                ))}
                
                {/* Bottom Padding */}
                <div className="h-[calc(50%-24px)]"></div>
              </div>
              
              {/* Gradient Overlays */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-white to-transparent pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none"></div>
            </div>
            
            {/* Confirm Button */}
            <div className="px-5 pb-6">
              <button
                onClick={() => setShowBankModal(false)}
                className="w-full py-3 bg-blue-500 text-white rounded-xl font-bold text-sm hover:bg-blue-600 transition"
              >
                নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}
