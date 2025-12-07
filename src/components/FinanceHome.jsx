"use client";

import { FiEye, FiActivity, FiDivideCircle } from 'react-icons/fi';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

// --- NavItem Component (Redesigned) ---
const NavItem = ({ imgSrc, label, href }) => {
    return (
        <Link href={href} className="flex flex-col justify-between items-center gap-2 text-center cursor-pointer group p-1 transition-all duration-300 hover:scale-105">
            <div className="relative w-12 h-12 md:w-14 md:h-14 p-2 rounded-full border border-white/10 group-hover:border-cyan-500/50 group-hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all duration-300 bg-[#1e2133]/50">
                <Image
                    src={imgSrc}
                    alt={label}
                    fill
                    style={{ objectFit: 'contain' }}
                    className="filter group-hover:brightness-125 transition-all duration-300"
                />
            </div>
            <span className="text-sm font-semibold text-gray-400 group-hover:text-cyan-400 transition-colors">
                {label}
            </span>
        </Link>
    );
};

// --- FinanceHome Component (Redesigned) ---
const FinanceHome = () => {

    const {user} = useAuth();
    // Ensuring values are numbers for safety, defaulting to 0
    const userBalance = user?.balance || 0;
    const investmentCount = user?.depositTotal || 0;

    const menuItems = [
        { imgSrc: "/withdraw2.png", label: "প্রত্যাহার", href: "/withdraw" },
        { imgSrc: "/equipment3.png", label: "দৈনিক চেকিং", href: "/daily-checkin" },
        // { imgSrc: "/checkin4.png", label: "আমাদের সম্পর্কে", href: "/our-about" },
        { imgSrc: "/help5.png", label: "গ্রাহক সেবা", href: "/support" },
    ];

    return (
        <main className="w-full">
            <div className="w-full text-white p-5 space-y-6">

                {/* --- Finance Status Card (HUD Style) --- */}
                <div className='relative p-[1px] rounded-2xl bg-gradient-to-br from-cyan-500/50 via-green-500/50 to-blue-500/50 shadow-[0_0_20px_rgba(6,182,212,0.3)]'>
                    <div className='bg-[#12141e] p-5 rounded-[15px] space-y-5'>
                        
                        {/* Card Header */}
                        <div className="flex justify-between items-center text-white pb-1 border-b border-white/10">
                            <div className="flex items-center gap-2">
                                <FiActivity size={24} className="text-green-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.7)]" />
                                <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-green-200">
                                    বিনিয়োগ স্ট্যাটাস
                                </h1>
                            </div>
                            <button className="text-gray-500 hover:text-cyan-400 p-2 rounded-full transition-colors">
                                <FiEye size={22} />
                            </button>
                        </div>

                        {/* Balance and Investment Section */}
                        <div className="flex items-center justify-between pt-3 relative">
                            
                            {/* Balance */}
                            <div className='text-center'>
                                <p className="text-sm text-gray-400 font-semibold mb-1">বর্তমান ব্যালেন্স</p>
                                <p className="text-3xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]">
                                    {userBalance.toFixed(1)}
                                </p>
                                <p className='text-xs text-gray-500'>BDT</p>
                            </div>

                            {/* Separator (Futuristic Line) */}
                            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-px h-16 bg-white/10">
                                <FiDivideCircle size={16} className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-cyan-400' />
                            </div>

                            {/* Investment */}
                            <div className='text-center'>
                                <p className="text-sm text-gray-400 font-semibold mb-1">সক্রিয় বিনিয়োগ</p>
                                <p className="text-3xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400 drop-shadow-[0_0_5px_rgba(248,113,113,0.5)]">
                                    {investmentCount.toFixed(1)}
                                </p>
                                <p className='text-xs text-gray-500'>BDT</p>
                            </div>
                        </div>

                    </div>
                </div>

                {/* --- Navigation Menu --- */}
                <div className="px-3  py-4 rounded-xl bg-[#12141e]/80 backdrop-blur-sm border border-white/10 shadow-lg">
                    <nav className="flex items-center justify-evenly gap-4">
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