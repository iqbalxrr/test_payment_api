"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Swal from "sweetalert2";
import { FiPhone, FiLock, FiEye, FiEyeOff, FiArrowRight, FiKey, FiRefreshCw } from "react-icons/fi";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";


/* ---------------- TOAST ---------------- */
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 5000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

/* ---------------- CAPTCHA ---------------- */
const generateCaptcha = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let captcha = "";
  for (let i = 0; i < 4; i++) {
    captcha += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return captcha;
};

// Signup Mutation Function
const signupUser = async (data) => {
  const response = await api.post("/auth/signup", data);
  return response.data;
};

export default function SignUpClient() {
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [password, setPassword] = useState("");
  const [inputReferCode, setInputReferCode] = useState("");
  const referCode = searchParams.get("ref") || searchParams.get("refCode") || inputReferCode;
  const urlRef = searchParams.get("ref") || searchParams.get("refCode");
  const [captchaText, setCaptchaText] = useState(() => generateCaptcha());

  /* ---------------- CAPTCHA STYLE ---------------- */
  const captchaStyles = [
    { transform: "rotate(-5deg) translateY(-2px)", color: "#60a5fa", textShadow: "0 0 5px #60a5fa" },
    { transform: "rotate(3deg) translateY(2px)", color: "#f87171", textShadow: "0 0 5px #f87171" },
    { transform: "rotate(-4deg) translateY(-1px)", color: "#c084fc", textShadow: "0 0 5px #c084fc" },
    { transform: "rotate(6deg) translateY(1px)", color: "#4ade80", textShadow: "0 0 5px #4ade80" },
  ];

  // React Query Mutation
  const mutation = useMutation({
    mutationFn: signupUser,
    onSuccess: () => {
        Toast.fire({ icon: "success", title: "সাইন আপ সম্পূর্ণ!" });
        setTimeout(() => (window.location.href = "/"), 800);
    },
    onError: (error) => {
        const errorMessage = error.response?.data?.error || "সাইন আপ ব্যর্থ!";
        Toast.fire({ icon: "error", title: errorMessage });
    }
  });


  /* ---------------- SIGNUP ---------------- */
  const handleSignUp = async (e) => {
    e.preventDefault();

    if (!mobile || !password) {
      Toast.fire({ icon: "error", title: "মোবাইল এবং পাসওয়ার্ড প্রয়োজন!" });
      return;
    }

    if (!referCode) {
      Toast.fire({ icon: "error", title: "আমন্ত্রণ কোড প্রয়োজন!" });
      return;
    }

    const mobileRegex = /^1[3-9][0-9]{8}$/;
    if (!mobileRegex.test(mobile)) {
      Toast.fire({ icon: "error", title: "সঠিক মোবাইল নম্বর দিন!" });
      return;
    }

    if (captchaInput.toLowerCase() !== captchaText.toLowerCase()) {
      Toast.fire({ icon: "error", title: "ভুল ক্যাপচা কোড!" });
      setCaptchaText(generateCaptcha());
      setCaptchaInput("");
      return;
    }

    mutation.mutate({ mobile, password, referCode });
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto font-sans relative overflow-hidden bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
      {/* Decorative Circles */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-300/20 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-5">
        {/* LOGO & TITLE */}
        <div className="text-center mb-5">
          <div className="inline-block p-4 rounded-3xl shadow-xl mb-3">
            <Image
              src="/logo.png"
              alt="Logo"
              width={100}
              height={33}
              className="mx-auto"
              priority
            />
          </div>
          <h1 className="text-3xl font-black text-blue-700 mb-2">নতুন অ্যাকাউন্ট</h1>
          <p className="text-sm text-slate-800">আপনার তথ্য দিয়ে শুরু করুন</p>
        </div>

        {/* FORM CONTAINER */}
        <div className="w-full max-w-sm">
          <form onSubmit={handleSignUp} className="space-y-4">
            {/* Mobile Field */}
            <div className="group">
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-1 shadow-lg transition-all group-focus-within:shadow-xl">
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex items-center gap-2 text-[#4A90E2]">
                    <FiPhone size={20} />
                    <span className="text-sm font-bold">+880</span>
                  </div>
                  <div className="w-px h-6 bg-gray-200"></div>
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="flex-1 bg-transparent text-slate-800 font-medium placeholder-slate-400 focus:outline-none"
                    placeholder="মোবাইল নম্বর"
                    maxLength={11}
                  />
                </div>
              </div>
            </div>

            {/* Captcha Field */}
            <div className="group">
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-1 shadow-lg transition-all group-focus-within:shadow-xl">
                <div className="flex items-center gap-3 px-4 py-3">
                  <input
                    type="text"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    className="flex-1 bg-transparent text-slate-800 font-medium placeholder-slate-400 focus:outline-none"
                    placeholder="ক্যাপচা কোড"
                  />
                  <div className="w-px h-6 bg-gray-200"></div>
                  <div
                    onClick={() => setCaptchaText(generateCaptcha())}
                    suppressHydrationWarning
                    className="flex items-center gap-2 cursor-pointer group/captcha"
                  >
                    {captchaText.split("").map((char, i) => (
                      <span key={i} className="font-black text-xl" style={captchaStyles[i % captchaStyles.length]}>
                        {char}
                      </span>
                    ))}
                    <FiRefreshCw className="text-slate-400 group-hover/captcha:text-[#4A90E2] transition ml-1" size={16} />
                  </div>
                </div>
              </div>
            </div>

            {/* Password Field */}
            <div className="group">
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-1 shadow-lg transition-all group-focus-within:shadow-xl">
                <div className="flex items-center gap-3 px-4 py-3">
                  <FiLock className="text-[#4A90E2]" size={20} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex-1 bg-transparent text-slate-800 font-medium placeholder-slate-400 focus:outline-none"
                    placeholder="পাসওয়ার্ড"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-[#4A90E2] transition"
                  >
                    {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Refer Code Field */}
            <div className="group">
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-1 shadow-lg transition-all group-focus-within:shadow-xl">
                <div className="flex items-center gap-3 px-4 py-3">
                  <FiKey className="text-[#4A90E2]" size={20} />
                  <input
                    type="text"
                    value={referCode}
                    readOnly={!!urlRef}
                    onChange={(e) => setInputReferCode(e.target.value)}
                    className="flex-1 bg-transparent text-slate-800 font-medium placeholder-slate-400 focus:outline-none disabled:opacity-70"
                    placeholder="আমন্ত্রণ কোড"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={mutation.isPending}
              className={`w-full py-4 rounded-2xl font-black text-base transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 ${
                mutation.isPending
                  ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                  : "bg-white text-[#4A90E2] hover:shadow-2xl"
              }`}
            >
              {mutation.isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-[#4A90E2] border-t-transparent rounded-full animate-spin"></div>
                  লোড হচ্ছে...
                </>
              ) : (
                <>
                  নিবন্ধন করুন
                  <FiArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          {/* Bottom Link */}
          <div className="text-center flex items-center justify-center gap-2 mt-4 pb-20">
            <p className="text-sm text-slate-800">ইতিমধ্যে অ্যাকাউন্ট আছে?</p>
            <Link
              href="/signin"
              className=" text-slate-800 font-bold text-sm underline"
            >
              লগইন করুন
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}