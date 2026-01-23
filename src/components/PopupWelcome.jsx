"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import Image from "next/image";

const PopupWelcome = () => {
  // শুরুতে false থাকবে যাতে অ্যানিমেশন স্মুথ হয়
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
            className="relative bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50 rounded-xl overflow-hidden max-w-md mx-auto "
          >
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 p-2 bg-white/90 hover:bg-white text-slate-600 hover:text-slate-800 rounded backdrop-blur-sm transition-all shadow-lg"
            >
              <FiX size={20} />
            </button>

            {/* Premium Image Section */}
            <div className="relative h-56 w-full">
              <Image
                src="/hero8.jpg"
                alt="Welcome to insitu"
                fill
                className="object-cover rounded-t-3xl"
                priority
              />
            </div>

            {/* Content Section */}
            <div className="px-7 pb-8 pt-5 text-center">
              <div className="w-12 h-1 bg-[#4A90E2] mx-auto mb-5 rounded-full" />
              
              <h2 className="text-xl font-black text-slate-800 leading-tight mb-3">
                স্বাগতম insitu
              </h2>

              <p className="text-slate-600 text-sm font-medium leading-relaxed mb-7">
                বিনিয়োগ বাজারে শীর্ষস্থানীয় এবং বাংলাদেশের সবচেয়ে নিরাপদ এবং স্থিতিশীল বিনিয়োগ প্ল্যাটফর্ম হিসেবে insitu উত্থান!
              </p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClose}
                className="w-full bg-gradient-to-r from-[#4A90E2] to-blue-500 text-white py-3.5 rounded-2xl font-bold text-base shadow-xl shadow-blue-300/30 hover:shadow-2xl hover:shadow-blue-400/40 transition-all"
              >
                শুরু করুন
              </motion.button>
            </div>

            {/* Decorative bottom element */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#4A90E2]/40 to-transparent" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PopupWelcome;