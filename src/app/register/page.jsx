"use client";
import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function RegistrationPage() {
  return (
    <div
      className="min-h-screen max-w-lg mx-auto flex items-center justify-center bg-cover bg-center p-4"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=80&w=1974&auto=format&fit=crop')",
      }}
    >
      <div className="w-full max-w-sm bg-black/30 backdrop-blur-md rounded-2xl shadow-lg p-8 space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">সাইন আপ</h1>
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

          <div className="flex gap-4">
            <input
              type="text"
              placeholder="ক্যাপচা লিখুন"
              className="flex-grow w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <div className="bg-white/90 text-black font-bold text-2xl tracking-widest px-4 py-2 rounded-md flex items-center justify-center select-none">
              NGeN
            </div>
          </div>

          <div>
            <input
              type="password"
              placeholder="পাসওয়ার্ড"
              className="w-full bg-white/20 text-white placeholder-gray-300 px-4 py-3 rounded-md border border-white/30 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="রেফার কোড"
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