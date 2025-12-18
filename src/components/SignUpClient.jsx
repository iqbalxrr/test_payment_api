"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Swal from "sweetalert2";
import { FiSend, FiEye, FiEyeOff } from "react-icons/fi";

/* ---------------- TOAST ---------------- */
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

/* ---------------- CAPTCHA ---------------- */
const generateCaptcha = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let captcha = "";
  for (let i = 0; i < 4; i++) {
    captcha += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return captcha;
};

export default function SignUpClient() {
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [password, setPassword] = useState("");
  const [referCode, setReferCode] = useState("");
  const [captchaText, setCaptchaText] = useState("");
  const [loading, setLoading] = useState(false);

  /* ---------------- INIT CAPTCHA ---------------- */
  useEffect(() => {
    setCaptchaText(generateCaptcha());
  }, []);

  /* ---------------- AUTO REFER CODE ---------------- */
  useEffect(() => {
    const codeFromUrl = searchParams.get("refCode");
    if (codeFromUrl) {
      setReferCode(codeFromUrl);
    }
  }, [searchParams]);

  /* ---------------- CAPTCHA STYLE ---------------- */
  const captchaStyles = [
    { transform: "rotate(-5deg) translateY(-2px)", color: "#60a5fa", textShadow: "0 0 5px #60a5fa" },
    { transform: "rotate(3deg) translateY(2px)", color: "#f87171", textShadow: "0 0 5px #f87171" },
    { transform: "rotate(-4deg) translateY(-1px)", color: "#c084fc", textShadow: "0 0 5px #c084fc" },
    { transform: "rotate(6deg) translateY(1px)", color: "#4ade80", textShadow: "0 0 5px #4ade80" },
  ];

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

    const mobileRegex = /^01[3-9][0-9]{8}$/;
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

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mobile, password, referCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        Toast.fire({ icon: "error", title: data.error || "সাইন আপ ব্যর্থ!" });
      } else {
        Toast.fire({ icon: "success", title: "সাইন আপ সম্পূর্ণ!" });
        setTimeout(() => (window.location.href = "/"), 800);
      }
    } catch {
      Toast.fire({ icon: "error", title: "নেটওয়ার্ক সমস্যা!" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto flex items-center justify-center bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 relative">
      <div className="w-full min-h-screen flex justify-center items-center bg-gray-950/85 backdrop-blur-xl relative">
        <div className="px-2 w-9/10 z-10">
          {/* Logo */}
          <div className="text-center relative z-10">
            <img src="/amd.png" alt="AMD" className="w-36 mx-auto drop-shadow-lg" />
            <h1 className="text-4xl font-bold text-white mt-4">নিবন্ধন করুন</h1>
            <p className="text-green-300 text-sm mt-1">আপনার অ্যাকাউন্ট তৈরি করুন</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSignUp} className="space-y-6 mt-8 relative z-10">
            
            {/* Mobile Field */}
            <div className="relative">
              <input
                id="mobile"
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="block w-full px-4 py-3 text-white bg-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 peer placeholder-transparent"
                placeholder=" "
              />
              <label
                htmlFor="mobile"
                className="absolute text-gray-400 duration-300 transform -translate-y-4 scale-75 top-2 left-4 z-10 origin-[0] peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:top-2 peer-focus:scale-75"
              >
                মোবাইল নম্বর
              </label>
            </div>

            {/* Captcha Field */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <input
                  id="captcha"
                  type="text"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  className="block w-full px-4 py-3 text-white bg-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 peer placeholder-transparent"
                  placeholder=" "
                />
                <label
                  htmlFor="captcha"
                  className="absolute text-gray-400 duration-300 transform -translate-y-4 scale-75 top-2 left-4 z-10 origin-[0] peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:top-2 peer-focus:scale-75"
                >
                  ক্যাপচা কোড
                </label>
              </div>
              <div
                onClick={() => setCaptchaText(generateCaptcha())}
                className="bg-white/10 px-4 h-[52px] rounded-xl flex items-center cursor-pointer border border-white/5 active:scale-95 transition"
              >
                {captchaText.split("").map((char, i) => (
                  <span key={i} className="font-black text-2xl mx-0.5" style={captchaStyles[i % captchaStyles.length]}>
                    {char}
                  </span>
                ))}
              </div>
            </div>

            {/* Password Field */}
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full px-4 py-3 text-white bg-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 peer placeholder-transparent"
                placeholder=" "
              />
              <label
                htmlFor="password"
                className="absolute text-gray-400 duration-300 transform -translate-y-4 scale-75 top-2 left-4 z-10 origin-[0] peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:top-2 peer-focus:scale-75"
              >
                পাসওয়ার্ড
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 text-gray-300 hover:text-green-300 flex items-center"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {/* Refer Code Field */}
            <div className="relative">
              <input
                id="referCode"
                type="text"
                value={referCode}
                readOnly={!!searchParams.get("refCode")}
                onChange={(e) => setReferCode(e.target.value)}
                className="block w-full px-4 py-3 text-white bg-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 peer placeholder-transparent disabled:opacity-70"
                placeholder=" "
              />
              <label
                htmlFor="referCode"
                className="absolute text-gray-400 duration-300 transform -translate-y-4 scale-75 top-2 left-4 z-10 origin-[0] peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-focus:top-2 peer-focus:scale-75"
              >
                আমন্ত্রণ কোড 
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-500/40 hover:bg-green-500 transition active:scale-95 disabled:opacity-50"
            >
              {loading ? "লোড হচ্ছে..." : (
                <>
                  <FiSend className="inline mr-2" /> সাইন আপ
                </>
              )}
            </button>
          </form>

          {/* Bottom Link */}
          <div className="text-center mt-6 relative z-10">
            <Link href="/signin" className="text-green-400 font-semibold hover:text-green-300">
              ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}