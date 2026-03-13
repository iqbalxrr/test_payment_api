"use client";
import { FiLoader } from "react-icons/fi";

export default function DotsLoader() {
  return (
    <div className="max-w-lg mx-auto bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50 ">
    <div className="text-center flex flex-col items-center justify-center py-20 px-6 min-h-screen">
      <FiLoader size={32} className="animate-spin text-orange-500 opacity-50" />
      <p className="text-sm font-bold text-slate-500 mt-4">ডাটা লোড হচ্ছে...</p>
    </div>
    </div>
  );
}
