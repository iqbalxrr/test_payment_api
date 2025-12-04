"use client";

import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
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

export default function BindCard() {
  const { user } = useAuth();
  
  // user.bindCard ? value exsits
  const binded = user?.bindCard?.number ? true : false;

  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [bankName, setBankName] = useState("bKash");

  const handleSubmit = async () => {
    if (!name || !number || !bankName) {
      return Toast.fire({
        icon: "error",
        title: "সব ফিল্ড পূরণ করুন!",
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
        title: "সফলভাবে সংরক্ষণ করা হয়েছে!",
      });

      setName("");
      setNumber("");
    } else {
      Toast.fire({
        icon: "error",
        title: "ত্রুটি! আবার চেষ্টা করুন।",
      });
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <header className="sticky top-0 z-50 py-4 bg-gray-900/80 backdrop-blur-sm text-center shadow-lg">
        <p className="text-lg font-semibold">ব্যাংক কার্ড বাঁধা</p>
      </header>

      <div className="bg-[#0F172B] min-h-screen px-4 pt-10 space-y-4 text-white">

        {/* Select bKash / Nagad */}
        <div className="flex items-center justify-between gap-3">

          <div
            onClick={() => !binded && setBankName("bKash")}
            className={`flex items-center gap-2 w-full p-3 rounded-lg cursor-pointer border 
              ${bankName === "bKash" ? "border-green-500" : "border-gray-600"}`}
          >
            <input
              type="radio"
              name="bank"
              checked={bankName === "bKash"}
              disabled={binded}
              onChange={() => setBankName("bKash")}
            />
            <p className="font-semibold">bKash</p>
          </div>

          <div
            onClick={() => !binded && setBankName("Nagad")}
            className={`flex items-center gap-2 w-full p-3 rounded-lg cursor-pointer border 
              ${bankName === "Nagad" ? "border-green-500" : "border-gray-600"}`}
          >
            <input
              type="radio"
              name="bank"
              checked={bankName === "Nagad"}
              disabled={binded}
              onChange={() => setBankName("Nagad")}
            />
            <p className="font-semibold">Nagad</p>
          </div>
        </div>

        {/* Name input */}
        <input
          disabled={binded}
          className="w-full p-3 rounded-lg border bg-transparent disabled:opacity-50"
          placeholder="প্রাপক নাম"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Number input */}
        <input
          disabled={binded}
          className="w-full p-3 rounded-lg border bg-transparent disabled:opacity-50"
          placeholder="ব্যাংক অ্যাকাউন্ট নম্বর"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
        />

        {/* Submit Button */}
        <button
          disabled={binded}
          onClick={handleSubmit}
          className={`w-full py-3 font-bold rounded-lg ${
            binded
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-green-600 text-white"
          }`}
        >
          {binded ? "আগেই বাঁধা হয়েছে" : "সংরক্ষণ করুন"}
        </button>
      </div>
    </div>
  );
}
