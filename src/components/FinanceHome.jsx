"use client";

import { FiEye, FiActivity, FiDivideCircle } from 'react-icons/fi';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

// --- NavItem Component (Redesigned) ---
const NavItem = ({ imgSrc, label, href }) => {
    return (
        <Link href={href} className="flex flex-col items-center gap-1.5 transition-all duration-300 active:scale-95">
            <div className="w-14 h-14 rounded-2xl shadow-md border border-gray-100 flex items-center justify-center p-3 relative overflow-hidden group hover:shadow-lg transition-all">
                <div className="absolute inset-0 bg-[#4A90E2] opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative w-full h-full">
                    <Image
                        src={imgSrc}
                        alt={label}
                        fill
                        style={{ objectFit: 'contain' }}
                    />
                </div>
            </div>
            <span className="text-[12px] font-bold text-slate-600 uppercase tracking-tight">
                {label}
            </span>
        </Link>
    );
};

// --- FinanceHome Component (Redesigned) ---
const FinanceHome = () => {

    const {user} = useAuth();
    const userBalance = user?.balance || 0;
    const investmentCount = user?.depositTotal || 0;

    const menuItems = [
        { imgSrc: "/withdraw2.png", label: "প্রত্যাহার", href: "/withdraw" },
        { imgSrc: "/equipment3.png", label: "দৈনিক চেকিং", href: "/daily-checkin" },
        { imgSrc: "/help5.png", label: "গ্রাহক সেবা", href: "https://t.me/amd_support01"  },
    ];

    return (
        <main className="w-full">
            <div className="w-full px-5 py-6 space-y-6">

                {/* --- Finance Status Card (Premium Blue Concept) --- */}
                <div className='relative overflow-hidden  bg-gradient-to-br from-[#4A90E2] to-[#2C3E50] shadow-xl p-6'>
                    {/* Background Accents */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#4A90E2]/20 rounded-full blur-3xl" />
                    
                    <div className='relative z-10 space-y-6'>
                        {/* Card Header */}
                        <div className="flex justify-between items-center text-white/90 border-b border-white/10 pb-4">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md border border-white/20">
                                    <FiActivity size={18} className="text-white" />
                                </div>
                                <h1 className="text-lg font-black tracking-tight">
                                    বিনিয়োগ স্ট্যাটাস
                                </h1>
                            </div>
                            <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                <FiEye size={20} className="text-white/80" />
                            </button>
                        </div>

                        {/* Balance and Investment Section */}
                        <div className="grid grid-cols-2 gap-4 relative">
                            {/* Balance */}
                            <div className='bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center'>
                                <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest mb-1">বর্তমান ব্যালেন্স</p>
                                <div className="flex items-baseline justify-center gap-1">
                                    <span className="text-2xl font-black text-white">৳</span>
                                    <span className="text-2xl font-black text-white leading-none">
                                        {userBalance.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                                    </span>
                                </div>
                            </div>

                            {/* Investment */}
                            <div className='bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center'>
                                <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest mb-1">সক্রিয় বিনিয়োগ</p>
                                <div className="flex items-baseline justify-center gap-1">
                                    <span className="text-2xl font-black text-white">৳</span>
                                    <span className="text-2xl font-black text-white leading-none">
                                        {investmentCount.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Action Button */}
                        <Link href="/deposit" className="flex items-center justify-center gap-2 w-full py-3.5 bg-white text-[#4A90E2] font-black rounded-xl shadow-lg active:scale-[0.98] transition-all">
                            <span>ব্যালেন্স রিচার্জ করুন</span>
                            <div className="w-5 h-5 bg-[#4A90E2] rounded-full flex items-center justify-center">
                                <FiActivity size={10} className="text-white" />
                            </div>
                        </Link>
                    </div>
                </div>

                {/* --- Navigation Menu --- */}
                <div className="px-1 py-1">
                    <nav className="grid grid-cols-3 gap-4">
                        {menuItems.map((item, index) => (
                            <NavItem 
                                key={index} 
                                imgSrc={item.imgSrc} 
                                label={item.label} 
                                href={item.href}
                            />
                        ))}
                    </nav>
                </div>
            </div>
        </main>
    );
};

export default FinanceHome;