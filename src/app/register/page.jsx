"use client";
import React, { useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function RegistrationPage() {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [referCode, setReferCode] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!mobile || !password) {
      setMessage("মোবাইল এবং পাসওয়ার্ড প্রয়োজন।");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // 🔥 cookie receive & send
        body: JSON.stringify({ mobile, password, referCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "কিছু ভুল হয়েছে।");
      } else {
        setMessage("সাইন আপ সফল! 🎉");


        // 🔥 Cookie already saved → redirect
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setMessage("নেটওয়ার্ক বা সার্ভার সমস্যা।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen max-w-lg mx-auto flex items-center justify-center bg-cover bg-center p-4"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=80&w=1974&auto=format&fit=crop')",
      }}
    >
      <div className="w-full max-w-sm bg-black/30 backdrop-blur-md rounded-2xl shadow-lg p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">সাইন আপ</h1>
        </div>

        {message && (
          <div className="text-center text-yellow-300 font-medium">{message}</div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="মোবাইল নম্বর"
            className="w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
          />

          <div className="flex gap-4">
            <input
              type="text"
              placeholder="ক্যাপচা লিখুন"
              className="flex-grow w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
              value={captcha}
              onChange={(e) => setCaptcha(e.target.value)}
            />
            <div className="bg-white/90 text-black font-bold text-2xl tracking-widest px-4 py-2 rounded-md flex items-center justify-center select-none">
              NGeN
            </div>
          </div>

          <input
            type="password"
            placeholder="পাসওয়ার্ড"
            className="w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <input
            type="text"
            placeholder="রেফার কোড"
            className="w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
            value={referCode}
            onChange={(e) => setReferCode(e.target.value)}
          />

          <button
            type="submit"
            className="w-full bg-green-500/80 hover:bg-green-600 text-white font-bold py-3 rounded-md flex items-center justify-center transition-all duration-300"
            disabled={loading}
          >
            {loading ? "লোড হচ্ছে..." : <FiArrowRight size={24} />}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/signin"
            className="text-white hover:text-green-300 font-medium underline transition-colors"
          >
            সাইন ইন
          </Link>
        </div>
      </div>
    </div>
  );
}
