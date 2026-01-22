"use client";
import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaCoins, FaCalendarDay, FaGift, FaArrowRight } from 'react-icons/fa';

// ⚠️ আপনার আসল CheckInModal কম্পোনেন্টটি ইম্পোর্ট করা হয়েছে (যেমনটা আপনি প্রথম কোডে দেখিয়েছিলেন)
// নিশ্চিত করুন যে এই ফাইল পাথের মডালটি আপনার প্রজেক্টে বিদ্যমান:
import CheckInModal from "@/components/CheckInModal"; 

/**
 * 💰 Daily Check-in Component (About Section-এর ডিজাইনে তৈরি)
 */
export default function DailyCheckInPage() {
    const [openModal, setOpenModal] = useState(false);
    const [lastCheckInDate, setLastCheckInDate] = useState(null); 

    // Derived state: Check if the last check-in date matches today
    const today = new Date().toDateString();
    const isCheckedIn = lastCheckInDate === today;

    const BONUS_AMOUNT = 10; // দৈনিক বোনাসের পরিমাণ


    useEffect(() => {
        // ডেমো: localStorage থেকে শেষ চেক-ইন তারিখ লোড করা
        // Use setTimeout to avoid synchronous state update warning
        const timer = setTimeout(() => {
            const storedDate = localStorage.getItem('lastCheckInDate');
            if (storedDate) {
                setLastCheckInDate(storedDate); 
            }
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    // 🚀 চেক-ইন হ্যান্ডলার
    const handleCheckIn = () => {
        if (isCheckedIn) {
            // এই মেসেজটি মডালের বদলে ব্রাউজার অ্যালার্ট বা টোস্ট হিসেবে দেখাতে পারেন।
            // alert("আজকের চেক-ইন ইতিমধ্যেই সম্পন্ন হয়েছে!"); 
            return;
        }

        // 1. ডেমো: চেক-ইন সম্পন্ন করা
        localStorage.setItem('lastCheckInDate', today);
        setLastCheckInDate(today);
        
        // 2. মডাল ওপেন করা (আপনার আসল মডাল)
        setOpenModal(true);
        
        // 3. (প্রোডাকশন লজিক): এখানে সার্ভারে API কল করে ইউজার অ্যাকাউন্টে বোনাস যোগ করতে হবে।
    };

    // মডাল বন্ধ করার ফাংশন
    const closeModalHandler = () => {
        setOpenModal(false);
    };

    return (
        <>
            {/* Modal Show - আপনার আসল CheckInModal এখানে ব্যবহার হবে */}
            {openModal && (
                <CheckInModal
                    closeModal={closeModalHandler}
                    bonusAmount={BONUS_AMOUNT} // মডালে বোনাস অ্যামাউন্ট পাস করা হলো (যদি প্রয়োজন হয়)
                />
            )}

            {/* Main Container: About Section-এর ডিজাইন অনুসরণ করে */}
            <div className="min-h-screen max-w-lg mx-auto pb-24 bg-white text-slate-800 font-sans">
                
                {/* Header: স্টিকি এবং গ্লসি হেডার */}
                <header className="sticky top-0 z-50 py-3 bg-white border-b border-gray-100 shadow-sm text-center">
                    <h1 className="text-xl font-black text-slate-800 tracking-tight">
                         দৈনিক চেক-ইন
                    </h1>
                </header>

                <div className="p-5 space-y-8 ">

                    {/* Check-in Action Block */}
                    <div className="group relative bg-white border border-gray-100 rounded-[2.5rem] p-8 shadow-xl transition-all duration-300 hover:shadow-2xl">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100 text-[#4A90E2] shadow-sm">
                                        <FaGift size={28} className="animate-bounce" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4A90E2] mb-1">WELCOME REWARD</p>
                                        <h2 className="text-xl font-black text-slate-800 tracking-tight">আজকের বোনাস!</h2>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-3xl font-black text-[#4A90E2] tracking-tighter">
                                        <span className="text-sm mr-1">৳</span>{BONUS_AMOUNT}
                                    </p>
                                </div>
                            </div>
                            
                            <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8 text-center px-4">
                                প্রতিদিন অ্যাপে ফিরে এসে আপনার নির্ধারিত বোনাসটি সংগ্রহ করুন। এটি সরাসরি আপনার মূল ব্যালেন্সে যুক্ত হবে।
                            </p>

                            {/* Check-in Button */}
                            <button
                                onClick={handleCheckIn}
                                disabled={isCheckedIn}
                                className={`w-full py-5 text-xs font-black uppercase tracking-[0.2em] rounded-[1.5rem] transition-all duration-300 shadow-xl active:scale-95 ${
                                    isCheckedIn 
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none border border-gray-100'
                                    : 'bg-gradient-to-br from-[#4A90E2] to-[#2C3E50] text-white shadow-blue-100'
                                }`}
                            >
                                {isCheckedIn ? (
                                    "আজকের চেক-ইন সম্পন্ন"
                                ) : (
                                    "বোনাস সংগ্রহ করুন"
                                )}
                            </button>

                            {/* Last Check-in Status */}
                            {lastCheckInDate && (
                                <p className="mt-6 text-[10px] font-black uppercase tracking-widest text-center text-slate-300">
                                    LAST CHECK-IN: {lastCheckInDate}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* 2. Rules and Information (Core Pillars Design) */}
                    <div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 border-l-4 border-[#4A90E2] pl-4">
                            চেক-ইন নিয়মাবলী
                        </h3>
                        <div className="grid grid-cols-1 gap-4">
                            
                            {/* Rule 1: Once a day */}
                            <div className="p-5 rounded-2xl bg-slate-50 border border-gray-100 transition-all duration-300 hover:bg-white hover:shadow-lg group">
                                <div className='flex items-center gap-4 mb-3'>
                                    <div className="w-10 h-10 rounded-xl bg-blue-100/50 flex items-center justify-center text-[#4A90E2] group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                        <FaCalendarDay size={18} />
                                    </div>
                                    <h3 className="text-base font-black text-slate-800 tracking-tight">দৈনিক সীমা</h3>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed pl-14">একজন ব্যবহারকারী ২৪ ঘন্টায় মাত্র একবার চেক-ইন করার সুযোগ পাবেন। একাধিকবার চেষ্টা করলে তা গ্রহণ করা হবে না।</p>
                            </div>

                            {/* Rule 2: Bonus Amount */}
                            <div className="p-5 rounded-2xl bg-slate-50 border border-gray-100 transition-all duration-300 hover:bg-white hover:shadow-lg group">
                                <div className='flex items-center gap-4 mb-3'>
                                    <div className="w-10 h-10 rounded-xl bg-blue-100/50 flex items-center justify-center text-[#4A90E2] group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                        <FaCoins size={18} />
                                    </div>
                                    <h3 className="text-base font-black text-slate-800 tracking-tight">বোনাসের পরিমাণ</h3>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed pl-14">প্রতিটি সফল দৈনিক চেক-ইনের জন্য আপনার মূল অ্যাকাউন্টে ঠিক {BONUS_AMOUNT} টাকা বোনাস যোগ করা হবে।</p>
                            </div>

                            {/* Rule 3: Instant Credit */}
                            <div className="p-5 rounded-2xl bg-slate-50 border border-gray-100 transition-all duration-300 hover:bg-white hover:shadow-lg group">
                                <div className='flex items-center gap-4 mb-3'>
                                    <div className="w-10 h-10 rounded-xl bg-blue-100/50 flex items-center justify-center text-[#4A90E2] group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                        <FaCheckCircle size={18} />
                                    </div>
                                    <h3 className="text-base font-black text-slate-800 tracking-tight">বোনাস জমা</h3>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed pl-14">চেক-ইন করার সাথে সাথেই বোনাসের টাকা আপনার মূল ব্যালেন্সে স্বয়ংক্রিয়ভাবে যুক্ত হয়ে যাবে।</p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}