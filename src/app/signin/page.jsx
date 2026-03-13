"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiPhone, FiLock, FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import Swal from "sweetalert2";
import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

const loginUser = async (data) => {
    const response = await api.post("/auth/signin", data);
    return response.data;
};

export default function LoginPage() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const { alerts, removeAlert, success, error } = useCustomAlert();

  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
        success("সফলভাবে লগইন হয়েছে!");
        setTimeout(() => {
            window.location.href = "/";
        }, 800);
    },
    onError: (err) => {
      const errorMessage = err.response?.data?.error || "সঠিক তথ্য দিন!";
      error(errorMessage);
    }
  });

  const handleSignIn = async (e) => {
    e.preventDefault();

   const mobileRegex = /^1[3-9][0-9]{8}$/;
    if (!mobileRegex.test(mobile)) {
      error("সঠিক মোবাইল নম্বর দিন!");
      return;
    }

    mutation.mutate({ mobile, password });
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto font-sans relative overflow-hidden bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
      {/* Decorative Circles */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-300/20 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-5">
        {/* LOGO & TITLE */}
        <div className="text-center mb-6">
          <div className="inline-block p-4 rounded-3xl shadow-xl mb-3">
            <Image
              src="/logo.png"
              alt="Logo"
              width={100}
              height={33}
              className="mx-auto "
            />
          </div>
          <h1 className="text-3xl font-black text-blue-700 mb-2">স্বাগতম!</h1>
          <p className="text-sm text-slate-800">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>
        </div>

        {/* FORM CONTAINER */}
        <div className="w-full max-w-sm">
          <form onSubmit={handleSignIn} className="space-y-4">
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
                  প্রবেশ করুন
                  <FiArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          {/* Bottom Link */}
          <div className="text-center mt-8">
            <p className="text-sm text-slate-800 mb-3">অ্যাকাউন্ট নেই?</p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-slate-800 font-bold text-sm rounded-xl hover:bg-white/30 transition border border-white/30"
            >
              নিবন্ধন করুন
              <FiArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </div>
  );
}
