"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import Image from "next/image";

const PopupWelcome = () => {
  // শুরুতে false থাকবে যাতে অ্যানিমেশন স্মুথ হয়
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Check if the popup has already been shown in this session
    const shown = sessionStorage.getItem("popup_shown");
    
    if (!shown) {
      // Show the popup after a short delay
      const timer = setTimeout(() => {
        setShow(true);
        sessionStorage.setItem("popup_shown", "true");
      }, 500);

      return () => clearTimeout(timer);
    }
  }, []);

  // ক্লোজ করার ফাংশন
  const handleClose = () => {
    setShow(false);
  };

  if (!show) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center p-4 z-[99999]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop with elegant blur */}
          <div className="absolute inset-0" onClick={handleClose} />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-[#0C2C2B]  overflow-hidden max-w-md w-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-[#C9A24D]/30"
          >
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 text-white/80 hover:text-white rounded-full backdrop-blur-sm transition-all border border-white/10"
            >
              <FiX size={20} />
            </button>

            {/* Premium Image Section */}
            <div className="relative h-64 w-full">
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C2C2B] via-transparent to-transparent z-[1]" />
              <Image
                src="/gold_investment_welcome_1769089115781.png"
                alt="Welcome to Goldfields"
                fill
                className="object-cover"
                priority
              />
              <div className="absolute top-6 left-8 z-[2]">
                <div className="bg-[#C9A24D] text-[#0C2C2B] px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase shadow-lg shadow-[#C9A24D]/20">
                  New Update
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="px-8 pb-10 pt-2 text-center">
              <div className="w-12 h-1 bg-[#C9A24D] mx-auto mb-6 rounded-full" />
              
              <h2 className="text-xl md:text-2xl font-bold text-white leading-tight mb-4">
                স্বাগতম গোল্ডফিল্ডসে
              </h2>

              <p className="text-[#C9A24D] text-lg md:text-xl font-medium leading-relaxed font-bengali">
                বিনিয়োগ বাজারে শীর্ষস্থানীয় এবং বাংলাদেশের সবচেয়ে নিরাপদ এবং স্থিতিশীল বিনিয়োগ প্ল্যাটফর্ম হিসেবে গোল্ডফিল্ডসের উত্থান!
              </p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClose}
                className="mt-8 w-full bg-gradient-to-r from-[#C9A24D] to-[#e4bd6b] text-[#0C2C2B] py-4 rounded-2xl font-bold text-lg shadow-xl shadow-[#C9A24D]/20 hover:shadow-[#C9A24D]/30 transition-all border-t border-white/20"
              >
                শুরু করুন
              </motion.button>
            </div>

            {/* Decorative bottom element */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#C9A24D]/40 to-transparent" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PopupWelcome;