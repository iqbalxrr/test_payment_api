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
    <div className="font-sans relative overflow-x-hidden text-white">
      <div className="max-w-lg mx-auto bg-color min-h-screen relative z-10">

        <header className="sticky top-0 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
          <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-violet-600 drop-shadow-lg"> 
            ব্যাংক কার্ড {binded ? "আপডেট" : "বাঁধা"}
          </h1>
        </header>

        <div className="p-5 space-y-6">

          {/* STATUS CARD */}
          <div className={`rounded-2xl p-5 ${binded 
            ? "bg-green-600/10 border border-green-500/50" 
            : "bg-cyan-600/10 border border-cyan-500/50"
          }`}>
            <div className="flex items-center gap-3">
              {binded 
                ? <FiCheckCircle className="text-green-400" size={24}/>
                : <FiAlertTriangle className="text-cyan-400" size={24}/>
              }
              <div>
                <p className="font-bold text-lg">
                  {binded ? "কার্ড বাঁধা আছে" : "কার্ড যোগ করুন"}
                </p>
                <p className="text-sm text-gray-300">
                  {binded 
                    ? `${user?.bindCard?.bankName} - ${user?.bindCard?.number}` 
                    : "উত্তোলনের জন্য একটি পেমেন্ট মেথড নির্বাচন করুন।"
                  }
                </p>
              </div>
            </div>
          </div>

          {/* —— Form —— */}
          <div className="space-y-4">

            <p className="text-sm font-bold text-gray-300">
              <FiCreditCard className="inline mr-2 text-cyan-400"/> পেমেন্ট মেথড:
            </p>

            {/* Bank Select */}
            <div className="flex items-center justify-between gap-4">
              {["bKash", "Nagad"].map((bank) => (
                <div
                  key={bank}
                  onClick={() => setBankName(bank)}
                  className={`flex flex-col items-center w-full py-4 rounded-xl cursor-pointer border-2
                    ${bankName === bank 
                      ? "bg-gradient-to-r from-green-500/20 to-cyan-500/20 border-green-500" 
                      : "bg-[#12141e] border-white/10 hover:border-gray-500"
                    }`}
                >
                  <p className="font-black text-xl">{bank}</p>
                  <span className="text-xs text-gray-400">Mobile Banking</span>
                </div>
              ))}
            </div>

            {/* Name */}
            <div className="relative">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"/>
              <input
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-[#0f111a] border border-white/10"
                placeholder="প্রাপক নাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* Number */}
            <div className="relative">
              <FiHash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"/>
              <input
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-[#0f111a] border border-white/10"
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
              className="w-full rounded-xl py-4 bg-gradient-to-r from-green-600 to-cyan-600 mt-6 font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-75"
            >
              {mutation.isPending ? "অপেক্ষা করুন..." : (binded ? (
                <> আপডেট করুন <FiEdit3/> </>
              ) : (
                <> সংরক্ষণ করুন <FiSend/> </>
              ))}
            </button>
          </div>

          <div className="text-center pt-4 text-xs text-gray-500">
            <Link href="/my-profile" className="text-cyan-400 underline">প্রোফাইলে ফিরে যান</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
