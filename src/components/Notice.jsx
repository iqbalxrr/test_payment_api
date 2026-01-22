"use client";
import { FiCpu } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

const fetchNotice = async () => {
    const response = await api.get("/notice");
    return response.data;
};

const Notice = () => {
  const { data } = useQuery({
      queryKey: ["notice"],
      queryFn: fetchNotice,
      staleTime: 5 * 60 * 1000, // 5 minutes cache
      refetchOnWindowFocus: false,
  });

  const text = data?.ok && data?.text ? data.text : null;

  if (!text) return null; // notice off থাকলে দেখাবে না

  return (
    <main className="max-w-lg mx-auto">
      <div className="w-full px-4">
        <div className="p-0.5 rounded-full">
          <div className="bg-linear-to-r from-[#4A90E2] to-[#2C3E50] rounded-full flex items-center shadow-lg shadow-blue-100">
            <div className="flex shrink-0 p-0.5 ml-1">
              <div className="h-9 w-9 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                <FiCpu size={20} className="text-white" />
              </div>
            </div>

            <div className="grow overflow-hidden pr-4">
              <marquee direction="left" scrollamount="6">
                <div className="py-2.5">
                  <span className="text-sm text-white font-black tracking-tight">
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
