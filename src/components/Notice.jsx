"use client";
import { FiCpu } from "react-icons/fi";
import { useEffect, useState } from "react";

const Notice = () => {
  const [text, setText] = useState("");

  useEffect(() => {
    const loadNotice = async () => {
      try {
        const res = await fetch("/api/notice");
        const data = await res.json();
        if (data.ok && data.text) setText(data.text);
      } catch (err) {
        console.error("Notice load failed");
      }
    };

    loadNotice();
  }, []);

  if (!text) return null; // notice off থাকলে দেখাবে না

  return (
    <main className="max-w-lg mx-auto">
      <div className="w-full px-4">
        <div className="p-0.5 rounded-full">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center">
            <div className="flex shrink-0 p-0.5 ml-1">
              <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center">
                <FiCpu size={24} className="text-blue-600" />
              </div>
            </div>

            <div className="flex-grow overflow-hidden pr-3">
              <marquee direction="left" scrollamount="8">
                <div className="py-2">
                  <span className="text-xl text-white font-semibold">
                    {text} 
                  </span>
                </div>
              </marquee>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Notice;
