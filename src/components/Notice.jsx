"use client";
import { HiSpeakerphone } from "react-icons/hi";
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
        <div className="relative group">
          {/* Animated Glow Wrapper */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 to-blue-600  blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
          
          <div className="relative bg-white/40 backdrop-blur-lg rounded-lg flex items-center p-1.5 border border-white/50 shadow-xl overflow-hidden">
            {/* Icon Container with Glassmorphism */}
            <div className="flex shrink-0 z-10">
              <div className="h-10 w-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110">
                <HiSpeakerphone size={22} className="text-white animate-pulse" />
              </div>
            </div>

            {/* Marquee Container */}
            <div className="grow overflow-hidden px-4">
              <marquee direction="left" scrollamount="6">
                <div className="py-2 flex items-center">
                  <span className="text-sm text-blue-900 font-bold tracking-tight whitespace-nowrap">
                    {text}
                  </span>
                  {/* Decorative bullet for marquee separation if looped */}
                  <span className="mx-4 h-1.5 w-1.5 bg-blue-400 rounded-full"></span>
                </div>
              </marquee>
            </div>

            {/* Decorative Shine Effect */}
            <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shine"></div>
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes shine {
          100% {
            left: 125%;
          }
        }
        .group-hover\:animate-shine:hover {
          animation: shine 0.8s;
        }
      `}</style>
    </main>
  );
};

export default Notice;
