"use client";
import { useState } from "react";
import Link from "next/link";
import { FiSend, FiEye, FiEyeOff } from "react-icons/fi";
import amdimage from "../../assets/amd.png";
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

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e) => {
    e.preventDefault();

    const mobileRegex = /^01[3-9][0-9]{8}$/;
    if (!mobileRegex.test(mobile)) {
      Toast.fire({
        icon: "error",
        title: "সঠিক মোবাইল নম্বর দিন!",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mobile, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        Toast.fire({
          icon: "error",
          title: data.error || "সঠিক তথ্য দিন!",
        });
        return;
      }

      Toast.fire({
        icon: "success",
        title: "সফলভাবে লগইন হয়েছে!",
      });

      setTimeout(() => {
        window.location.href = "/";
      }, 800);
    } catch (err) {
      Toast.fire({
        icon: "error",
        title: "নেটওয়ার্ক সমস্যা!",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto flex items-center justify-center bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 relative">

      {/* BORDER WRAPPER */}
      <div className="w-full p-[1px] relative">

        {/* GLASS CARD */}
        <div className="bg-gray-950/85 backdrop-blur-xl -mx-1 -mt-1 px-8 py-56 relative z-10">

          {/* GLOW EFFECT */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            <div className="absolute -top-[10%] left-[20%] w-[50%] h-[50%] bg-blue-600/5 rounded-full blur-[130px]"></div>
            <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-purple-600/5 rounded-full blur-[120px]"></div>
          </div>

          {/* TITLE */}
          <div className="text-center relative z-10">
            <img src={amdimage.src} alt="AMD" className="w-52 mx-auto drop-shadow-lg" />
            <h1 className="text-4xl font-bold text-white mt-4">প্রবেশ করুন</h1>
            <p className="text-green-300 text-sm mt-1">আপনার অ্যাকাউন্টে লগইন করুন</p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSignIn} className="space-y-6 relative z-10 mt-8">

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
                className="absolute text-gray-300 duration-300 transform -translate-y-4 scale-75 top-2 left-4 z-10 origin-[0]
                peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 
                peer-placeholder-shown:-translate-y-1/2 peer-focus:top-2 peer-focus:scale-75"
              >
                মোবাইল নম্বর
              </label>
            </div>

            {/* Password */}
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
                className="absolute text-gray-300 duration-300 transform -translate-y-4 scale-75 top-2 left-4 z-10 origin-[0]
                peer-focus:text-green-300 peer-placeholder-shown:scale-100 peer-placeholder-shown:top-1/2 
                peer-placeholder-shown:-translate-y-1/2 peer-focus:top-2 peer-focus:scale-75"
              >
                পাসওয়ার্ড
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 text-gray-300 hover:text-green-300 flex items-center"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-500/40 hover:bg-green-500 transition active:scale-95 disabled:opacity-50"
            >
              {loading ? "লোড হচ্ছে..." : (
                <>
                  <FiSend className="inline mr-2" /> সাইন ইন
                </>
              )}
            </button>
          </form>

          {/* Bottom */}
          <div className="text-center mt-6 relative z-10">
            <p className="text-gray-400 text-sm">অ্যাকাউন্ট নেই?</p>
            <Link href="/signup" className="text-green-400 font-semibold hover:text-green-300">
              নিবন্ধন করুন
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
