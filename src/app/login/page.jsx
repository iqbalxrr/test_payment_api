"use client";
import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function LoginPage() {
  return (
    <div
      className="min-h-screen max-w-xl mx-auto flex items-center justify-center bg-cover bg-center p-4"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=80&w=1974&auto=format&fit=crop')",
      }}
    >
      <div className="w-full max-w-sm bg-black/30 backdrop-blur-md rounded-2xl shadow-lg p-8 space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">সাইন ইন</h1>
        </div>

        {/* Form */}
        <form className="space-y-6">
          <div>
            <input
              type="text"
              placeholder="মোবাইল নম্বর"
              className="w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="পাসওয়ার্ড"
              className="w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-green-500/80 hover:bg-green-600 text-white font-bold py-3 rounded-md flex items-center justify-center transition-all duration-300"
          >
            <FiArrowRight size={24} />
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center">
          <Link
            href="/signup"
            className="text-white hover:text-green-300 font-medium underline transition-colors"
          >
            সাইন আপ
          </Link>
        </div>
      </div>
    </div>
  );
}
