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
            <div className="min-h-screen max-w-lg mx-auto pb-24 bg-color text-white">
                
                {/* Header: স্টিকি এবং গ্লসি হেডার */}
                <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center mb-6">
                    <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400 tracking-wider flex items-center justify-center">
                         দৈনিক চেক-ইন
                    </h1>
                </header>

                <div className="p-5 space-y-8 ">

                    {/* Check-in Action Block */}
                    <div className={`p-6 rounded-xl shadow-2xl border ${isCheckedIn ? 'bg-green-900/40 border-green-600/50' : 'bg-blue-900/40 border-blue-600/50'}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-extrabold text-white flex items-center">
                                <FaGift className="mr-3 text-3xl text-red-400 animate-pulse" /> আজকের বোনাস!
                            </h2>
                            <p className="text-2xl font-black text-yellow-300">
                                +{BONUS_AMOUNT}৳
                            </p>
                        </div>
                        
                        <p className="text-gray-300 leading-relaxed mb-6 italic text-center">
                            দৈনিক একবার চেক-ইন করে আপনার অ্যাকাউন্টে **৳{BONUS_AMOUNT} টাকা** বোনাস যোগ করুন।
                        </p>

                        {/* Check-in Button */}
                        <button
                            onClick={handleCheckIn}
                            disabled={isCheckedIn}
                            className={`w-full py-4 text-lg font-extrabold rounded-full transition-all duration-300 shadow-lg ${
                                isCheckedIn 
                                ? 'bg-gray-500 cursor-not-allowed flex items-center justify-center'
                                : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:shadow-cyan-500/50 hover:scale-[1.02]'
                            }`}
                        >
                            {isCheckedIn ? (
                                <>
                                    আজকের চেক-ইন সম্পন্ন
                                </>
                            ) : (
                                <>
                                    চেক-ইন করুন 
                                </>
                            )}
                        </button>

                        {/* Last Check-in Status */}
                        {lastCheckInDate && (
                            <p className="mt-4 text-xs text-center text-gray-400">
                                শেষ চেক-ইন: **{lastCheckInDate}**
                            </p>
                        )}
                    </div>

                    {/* 2. Rules and Information (Core Pillars Design) */}
                    <h3 className="text-xl font-bold text-gray-200 border-l-4 border-yellow-500 pl-3 mt-8 mb-4">
                        চেক-ইন নিয়মাবলী
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                        
                        {/* Rule 1: Once a day */}
                        <div className="p-4 rounded-lg border border-slate-700 bg-red-900/20 hover:border-red-500 transition-all duration-300 shadow-md">
                            <div className='flex items-center space-x-3 mb-2'>
                                <FaCalendarDay size={24} className="text-red-400" />
                                <h3 className="text-lg font-bold text-white">দৈনিক সীমা</h3>
                            </div>
                            <p className="text-sm text-gray-400 pl-8">একজন ব্যবহারকারী **২৪ ঘন্টায় মাত্র একবার** চেক-ইন করার সুযোগ পাবেন। একাধিকবার চেষ্টা করলে তা গ্রহণ করা হবে না।</p>
                        </div>

                        {/* Rule 2: Bonus Amount */}
                        <div className="p-4 rounded-lg border border-slate-700 bg-amber-900/20 hover:border-amber-500 transition-all duration-300 shadow-md">
                            <div className='flex items-center space-x-3 mb-2'>
                                <FaCoins size={24} className="text-yellow-400" />
                                <h3 className="text-lg font-bold text-white">বোনাসের পরিমাণ</h3>
                            </div>
                            <p className="text-sm text-gray-400 pl-8">প্রতিটি সফল দৈনিক চেক-ইনের জন্য আপনার মূল অ্যাকাউন্টে **ঠিক ${BONUS_AMOUNT} টাকা** বোনাস যোগ করা হবে।</p>
                        </div>

                        {/* Rule 3: Instant Credit */}
                        <div className="p-4 rounded-lg border border-slate-700 bg-teal-900/20 hover:border-teal-500 transition-all duration-300 shadow-md">
                            <div className='flex items-center space-x-3 mb-2'>
                                <FaCheckCircle size={24} className="text-green-400" />
                                <h3 className="text-lg font-bold text-white">বোনাস জমা</h3>
                            </div>
                            <p className="text-sm text-gray-400 pl-8">চেক-ইন করার সাথে সাথেই বোনাসের টাকা আপনার **মূল ব্যালেন্সে স্বয়ংক্রিয়ভাবে** যুক্ত হয়ে যাবে।</p>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}