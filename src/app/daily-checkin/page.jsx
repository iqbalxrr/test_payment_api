"use client";
import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaCoins, FaCalendarDay, FaGift, FaStar, FaTrophy, FaFire } from 'react-icons/fa';
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import Swal from "sweetalert2";
import DotsLoader from "@/components/Loader";

const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 5000,
    timerProgressBar: true,
});

/**
 * 💰 Daily Check-in Component - Completely Redesigned
 */
export default function DailyCheckInPage() {
    const { user, loading } = useAuth();
    const [lastCheckInDate, setLastCheckInDate] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    // Derived state: Check if the last check-in date matches today
    const today = new Date().toDateString();
    const isCheckedIn = lastCheckInDate === today;

    const BONUS_AMOUNT = 10; // দৈনিক বোনাসের পরিমাণ

    useEffect(() => {
        if (!loading && !user) {
            window.location.href = "/signin";
        }
    }, [loading, user]);

    useEffect(() => {
        // localStorage থেকে শেষ চেক-ইন তারিখ লোড করা
        const timer = setTimeout(() => {
            const storedDate = localStorage.getItem('lastCheckInDate');
            if (storedDate) {
                setLastCheckInDate(storedDate); 
            }
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    // 🚀 চেক-ইন হ্যান্ডলার
    const handleCheckIn = async () => {
        if (isCheckedIn || isProcessing) {
            return;
        }

        setIsProcessing(true);

        try {
            // API call to add bonus
            const response = await api.post('/checkin');
            
            if (response.data.ok) {
                // চেক-ইন সম্পন্ন করা
                localStorage.setItem('lastCheckInDate', today);
                setLastCheckInDate(today);
                
                // Success toast
                Toast.fire({
                    icon: "success",
                    title: response.data.message || `🎉 অভিনন্দন! ৳${BONUS_AMOUNT} বোনাস যোগ হয়েছে!`,
                });
            } else {
                Toast.fire({
                    icon: "error",
                    title: response.data.error || "চেক-ইন ব্যর্থ হয়েছে!",
                });
            }
        } catch (error) {
            // If error is "already checked in", update the state
            if (error.response?.status === 400) {
                localStorage.setItem('lastCheckInDate', today);
                setLastCheckInDate(today);
            }
            
            Toast.fire({
                icon: "error",
                title: error.response?.data?.error || "কিছু ভুল হয়েছে!",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen max-w-lg mx-auto flex items-center justify-center bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
                <DotsLoader />
            </div>
        );
    }

    if (!user) return null;

    return (
        <>
            {/* Main Container */}
            <div className="min-h-screen max-w-lg mx-auto pb-24 bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50 font-sans">
                
                {/* Header */}
                <header className="pt-10 pb-6 px-5 text-center">
                    <h1 className="text-sm font-black text-white">দৈনিক চেক-ইন</h1>
                </header>

                <div className="px-5 space-y-6">

                    {/* Hero Section - Coin Animation */}
                    <div className="relative">
                        {/* Floating Background Elements */}
                        <div className="absolute top-0 left-10 w-20 h-20 bg-yellow-300/20 rounded-full blur-2xl animate-pulse"></div>
                        <div className="absolute bottom-0 right-10 w-24 h-24 bg-blue-300/20 rounded-full blur-2xl animate-pulse delay-75"></div>
                        
                        {/* Main Reward Card */}
                        <div className="relative bg-white/95 backdrop-blur-md rounded-[2rem] p-8 shadow-2xl border border-white/60 overflow-hidden">
                            {/* Decorative Corner Gradient */}
                            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-yellow-200/40 via-orange-200/30 to-transparent rounded-bl-full"></div>
                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-200/40 via-cyan-200/30 to-transparent rounded-tr-full"></div>
                            
                            <div className="relative z-10">
                                {/* Coin Icon with Glow */}
                                <div className="flex justify-center mb-6">
                                    <div className="relative">
                                        {/* Glow Effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full blur-xl opacity-60 animate-pulse"></div>
                                        {/* Coin */}
                                        <div className="relative w-24 h-24 bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-500 rounded-full flex items-center justify-center shadow-2xl border-4 border-yellow-300/50 animate-bounce">
                                            <FaCoins className="text-white text-4xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Bonus Amount */}
                                <div className="text-center mb-6">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">আজকের পুরস্কার</p>
                                    <div className="flex items-center justify-center gap-2">
                                        <FaStar className="text-yellow-500 text-xl animate-spin-slow" />
                                        <h2 className="text-6xl font-black bg-gradient-to-r from-[#4A90E2] to-blue-600 bg-clip-text text-transparent">
                                            ৳{BONUS_AMOUNT}
                                        </h2>
                                        <FaStar className="text-yellow-500 text-xl animate-spin-slow" />
                                    </div>
                                </div>

                                {/* Description */}
                                <p className="text-center text-sm text-slate-600 font-medium leading-relaxed mb-8 px-4">
                                    প্রতিদিন চেক-ইন করুন এবং আপনার বোনাস সংগ্রহ করুন। টাকা সরাসরি আপনার মূল ব্যালেন্সে যুক্ত হবে।
                                </p>

                                {/* Check-in Button */}
                                <button
                                    onClick={handleCheckIn}
                                    disabled={isCheckedIn || isProcessing}
                                    className={`w-full py-5 text-sm font-black uppercase tracking-wider rounded-2xl transition-all duration-300 shadow-xl active:scale-95 relative overflow-hidden ${
                                        isCheckedIn || isProcessing
                                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-[#4A90E2] via-blue-500 to-cyan-500 text-white shadow-blue-300/50 hover:shadow-2xl hover:shadow-blue-400/50'
                                    }`}
                                >
                                    {!isCheckedIn && !isProcessing && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                                    )}
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {isProcessing ? (
                                            <>
                                                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                প্রসেসিং...
                                            </>
                                        ) : isCheckedIn ? (
                                            <>
                                                <FaCheckCircle /> আজকের চেক-ইন সম্পন্ন
                                            </>
                                        ) : (
                                            <>
                                                <FaGift /> বোনাস সংগ্রহ করুন
                                            </>
                                        )}
                                    </span>
                                </button>

                                {/* Last Check-in Status */}
                                {lastCheckInDate && (
                                    <div className="mt-6 text-center">
                                        <p className="text-xs font-medium text-slate-400">
                                            শেষ চেক-ইন: <span className="font-bold text-slate-600">{lastCheckInDate}</span>
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Benefits Section - Icon Cards */}
                    <div>
                        <h3 className="text-lg font-black text-slate-700 mb-4 flex items-center gap-2">
                            <FaTrophy className="text-yellow-500" />
                            চেক-ইন সুবিধা
                        </h3>
                        
                        <div className="grid grid-cols-1 gap-3">
                            {/* Benefit 1 */}
                            <div className="group bg-white/90 backdrop-blur-sm rounded-2xl p-5 border border-white/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                                        <FaCalendarDay className="text-2xl" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-base font-black text-slate-800 mb-1">দৈনিক সীমা</h4>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            প্রতিদিন একবার চেক-ইন করার সুযোগ পাবেন। একাধিকবার চেষ্টা করলে তা গ্রহণ করা হবে না।
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Benefit 2 */}
                            <div className="group bg-white/90 backdrop-blur-sm rounded-2xl p-5 border border-white/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                                        <FaCoins className="text-2xl" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-base font-black text-slate-800 mb-1">বোনাসের পরিমাণ</h4>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            প্রতিটি সফল চেক-ইনের জন্য আপনার মূল অ্যাকাউন্টে ঠিক {BONUS_AMOUNT} টাকা বোনাস যোগ হবে।
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Benefit 3 */}
                            <div className="group bg-white/90 backdrop-blur-sm rounded-2xl p-5 border border-white/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                                        <FaFire className="text-2xl" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-base font-black text-slate-800 mb-1">তাৎক্ষণিক জমা</h4>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            চেক-ইন করার সাথে সাথেই বোনাসের টাকা আপনার মূল ব্যালেন্সে স্বয়ংক্রিয়ভাবে যুক্ত হবে।
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Motivational Banner */}
                    <div className="relative bg-gradient-to-r from-orange-400 via-pink-500 to-purple-500 rounded-2xl p-6 shadow-xl overflow-hidden">
                        {/* Animated Background Pattern */}
                        <div className="absolute inset-0 opacity-20">
                            <div className="absolute top-0 left-0 w-32 h-32 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                            <div className="absolute bottom-0 right-0 w-40 h-40 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
                        </div>
                        
                        <div className="relative z-10 text-center text-white">
                            <FaTrophy className="text-4xl mx-auto mb-3 animate-bounce" />
                            <h3 className="text-lg font-black mb-2">প্রতিদিন চেক-ইন করুন!</h3>
                            <p className="text-sm font-medium opacity-90">
                                নিয়মিত চেক-ইন করে আপনার আয় বৃদ্ধি করুন এবং বিশেষ পুরস্কার জিতুন।
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            <style jsx>{`
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
                .animate-shimmer {
                    animation: shimmer 2s infinite;
                }
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin-slow {
                    animation: spin-slow 3s linear infinite;
                }
            `}</style>
        </>
    );
}