
"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTelegramPlane } from "react-icons/fa";

const PopupWelcome = () => {
    const [show, setShow] = useState(false);

    useEffect(() => {
        // Check if popup already shown before
        const seen = localStorage.getItem("welcome_shown");
        if (!seen) {
            setShow(true);
            localStorage.setItem("welcome_shown", "true");
        }
    }, []);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    className="fixed inset-0 flex items-center justify-center backdrop-blur-md bg-black/40 z-50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        className="bg-gradient-to-br from-gray-900 to-blue-900 text-white p-6 md:p-8 rounded-2xl shadow-2xl max-w-md w-[90%] border border-blue-500/30"
                    >
                        <h1 className="text-2xl md:text-3xl font-bold text-center text-yellow-300">
                            AMD প্ল্যাটফর্মে স্বাগতম
                        </h1>

                        <p className="text-gray-200 mt-4 leading-relaxed text-center">
                            নতুন অ্যাকাউন্ট খুললেই <span className="text-yellow-300 font-bold">১০০ টাকা বোনাস</span>।  
                            প্রতিদিন আয় উপার্জন করুন এবং নির্দিষ্ট সময়ে সহজে তুলুন।  
                            একই প্ল্যান একাধিকবার কিনে আয় বাড়ানো সম্ভব।
                        </p>

                        <div className="mt-5 text-gray-300 text-sm space-y-1">
                            <p>🔹 ন্যূনতম ডিপোজিট: <span className="font-semibold">৫৮০ টাকা</span></p>
                            <p>🔹 ন্যূনতম উইথড্র: <span className="font-semibold">১৫০ টাকা</span></p>
                            <p>🔹 উইথড্র সময়: <span className="font-semibold">09:00–18:00</span></p>
                        </div>

                        <div className="mt-5 text-gray-300 text-sm space-y-1">
                            <p className="font-semibold text-blue-300">রেফারেল কমিশন:</p>
                            <p>⭐ X লেভেল: ২০%</p>
                            <p>⭐ Y লেভেল: ২%</p>
                            <p>⭐ Z লেভেল: ১%</p>
                        </div>

                        <div className="mt-6 flex justify-center">
                            <a
                                href="https://t.me/yourchannel"
                                target="_blank"
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-xl text-white font-semibold transition-all shadow-lg"
                            >
                                <FaTelegramPlane size={20} /> টেলিগ্রাম চ্যানেলে যোগদান করুন
                            </a>
                        </div>

                        <button
                            onClick={() => setShow(false)}
                            className="w-full mt-6 py-2 bg-black/40 hover:bg-black/60 rounded-xl text-gray-300 font-medium"
                        >
                            বন্ধ করুন
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default PopupWelcome;
