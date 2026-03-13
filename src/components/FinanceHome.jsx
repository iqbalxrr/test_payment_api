"use client";

import { useState, useMemo } from 'react';
import { BiWallet, BiShareAlt, BiHeadphone } from 'react-icons/bi';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import ShareModal from './ShareModal';

// --- NavItem Component (Premium Unique Design) ---
const NavItem = ({ icon: Icon, label, href, onClick }) => {
    const content = (
        <>
            {/* Animated Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#4A90E2]/0 via-purple-500/0 to-pink-500/0 group-hover:from-[#4A90E2]/10 group-hover:via-purple-500/5 group-hover:to-pink-500/10 transition-all duration-700" />
            
            {/* Floating Orb Effect */}
            <div className="absolute -top-8 -right-8 w-20 h-20 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
            
            {/* Icon Container with 3D Effect */}
            <div className="relative w-14 h-14 flex items-center justify-center bg-gradient-to-br from-[#4A90E2] to-[#357ABD] rounded-xl shadow-md group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                <div className="absolute inset-0 bg-white/20 rounded-xl" />
                <Icon size={28} className="relative text-white drop-shadow-lg" />
            </div>
            
            {/* Label with Gradient Text on Hover */}
            <span className="relative text-xs font-bold text-gray-700 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#4A90E2] group-hover:to-purple-600 transition-all duration-300 text-center leading-tight">
                {label}
            </span>
            
            {/* Bottom Accent Line */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#4A90E2] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </>
    );

    const className = "relative flex flex-col items-center gap-3 p-4 bg-gradient-to-br from-white via-blue-50/30 to-purple-50/20 rounded-2xl border border-blue-100/50 shadow-lg hover:shadow-2xl transition-all duration-500 active:scale-95 group overflow-hidden";

    if (onClick) {
        return (
            <button onClick={onClick} className={className}>
                {content}
            </button>
        );
    }

    return (
        <Link href={href} className={className}>
            {content}
        </Link>
    );
};

// --- FinanceHome Component (Redesigned) ---
const FinanceHome = () => {
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const {user, loading: authLoading} = useAuth();
    const userBalance = user?.balance || 0;
    const investmentCount = user?.depositTotal || 0;

    // Generate referral link on client side only
    const referralLink = useMemo(() => {
        if (typeof window !== 'undefined') {
            return user?.referCode 
                ? `${window.location.origin}/signup?ref=${user.referCode}`
                : `${window.location.origin}/signup`;
        }
        return '';
    }, [user?.referCode]);

    const referCode = user?.referCode;

    // Handle share button click with authentication check
    const handleShareClick = () => {
        if (!user) {
            window.location.href = "/signin";
            return;
        }
        setIsShareModalOpen(true);
    };

    // Don't render content while checking authentication
    if (authLoading) {
        return null;
    }

    const menuItems = [
        { icon: BiShareAlt, label: "আমার শেয়ার", onClick: handleShareClick },
        { icon: BiWallet, label: "প্রত্যাহার করুন", href: "/withdraw" },
        { icon: BiHeadphone, label: "গ্রাহক সেবা", href: "https://t.me/InsituHelp11"  },
    ];

    return (
        <main className="w-full">
            <div className="w-full px-5 py-6 space-y-6">

                {/* --- Finance Status Card (Premium Blue Concept) --- */}
                {/* <div className='relative overflow-hidden  bg-gradient-to-br from-[#4A90E2] to-[#2C3E50] shadow-xl p-6'>
                  
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#4A90E2]/20 rounded-full blur-3xl" />
                    
                    <div className='relative z-10 space-y-6'>
                        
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

                       
                        <div className="grid grid-cols-2 gap-4 relative">
                            
                            <div className='bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center'>
                                <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest mb-1">বর্তমান ব্যালেন্স</p>
                                <div className="flex items-baseline justify-center gap-1">
                                    <span className="text-2xl font-black text-white">৳</span>
                                    <span className="text-2xl font-black text-white leading-none">
                                        {userBalance.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                                    </span>
                                </div>
                            </div>

                          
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

                       
                        <Link href="/deposit" className="flex items-center justify-center gap-2 w-full py-3.5 bg-white text-[#4A90E2] font-black rounded-xl shadow-lg active:scale-[0.98] transition-all">
                            <span>ব্যালেন্স জমা করুন</span>
                            <div className="w-5 h-5 bg-[#4A90E2] rounded-full flex items-center justify-center">
                                <FiActivity size={10} className="text-white" />
                            </div>
                        </Link>
                    </div>
                </div> */}

                {/* --- Navigation Menu --- */}
                <div className="px-1 py-1">
                    <nav className="grid grid-cols-3 gap-3">
                        {menuItems.map((item, index) => (
                            <NavItem 
                                key={index} 
                                icon={item.icon} 
                                label={item.label} 
                                href={item.href}
                                onClick={item.onClick}
                            />
                        ))}
                    </nav>
                </div>

                {/* Share Modal */}
                <ShareModal 
                    isOpen={isShareModalOpen}
                    onClose={() => setIsShareModalOpen(false)}
                    referralLink={referralLink}
                    referCode={referCode}
                />
            </div>
        </main>
    );
};

export default FinanceHome;