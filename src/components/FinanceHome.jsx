"use client";

import { FiEye, FiActivity } from 'react-icons/fi';
import Image from 'next/image';
import Link from 'next/link'; // Link import করা হলো
import { useAuth } from '@/hooks/useAuth';

const NavItem = ({ imgSrc, label, href }) => {
    return (
        <Link href={href} className="flex flex-col justify-between items-center gap-2 text-center cursor-pointer group">
            <div className="relative w-12 h-12 md:w-14 md:h-14 transform transition-transform duration-300 group-hover:scale-110">
                <Image
                    src={imgSrc}
                    alt={label}
                    fill
                    style={{ objectFit: 'contain' }}
                />
            </div>
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                {label}
            </span>
        </Link>
    );
};

const FinanceHome = () => {

    const {user} = useAuth();
    const userBalance = user?.balance || 0;
    const investmentCount = user?.depositTotal || 0;

    const menuItems = [
        { imgSrc: "/withdraw2.png", label: "উত্তোলন", href: "/withdraw" },
        { imgSrc: "/equipment3.png", label: "দৈনিক চেকিং", href: "/daily-checkin" },
        { imgSrc: "/checkin4.png", label: "আমাদের সম্পর্কে", href: "/our-about" },
        { imgSrc: "/help5.png", label: "গ্রাহক সেবা", href: "/support" },
    ];

    return (
        <main className="bg-gray-900 max-w-lg mx-auto">
            <div className="w-full text-white rounded-lg p-5 space-y-5">

                  {/* Navigation Menu */}
                <div className=" mb-6 bg-slate-900 px-5 rounded-xl">
                    <nav className="flex items-center justify-between gap-8">
                        {menuItems.map((item, index) => (
                            <NavItem 
                                key={index} 
                                imgSrc={item.imgSrc} 
                                label={item.label} 
                                href={item.href} // route path assign করা হলো
                            />
                        ))}
                    </nav>
                </div>


                {/* Finance Header */}
                <div className="flex justify-between items-center border-b px-1 border-[#2899ff] pb-1">
                    <div className="flex items-center gap-2">
                        {/* <FiActivity size={24} className="text-yellow-300" /> */}
                        <h1 className="text-xl font-semibold">বিনিয়োগ স্ট্যাটাস</h1>
                    </div>
                    <button className="hover:bg-blue-600 p-2 rounded-full transition-colors">
                        {/* <FiEye size={22} /> */}
                    </button>
                </div>

                {/* Balance Section */}
                <div className="flex justify-around items-center  ">
                    <div>
                        <p className="text-sm text-blue-200">বর্তমান ব্যালেন্স</p>
                        <p className="text-3xl font-bold text-[#2899ff] mt-1">
                            BDT {userBalance.toFixed(2)}
                        </p>
                    </div>

                    <div className="h-16 pl-0 w-px  bg-[#2899ff]"></div>

                    <div>
                        <p className="text-sm text-blue-200">সক্রিয় বিনিয়োগ</p>
                        <p className="text-3xl font-bold text-[#2899ff] mt-1">  BDT {investmentCount.toFixed(2)}</p>
                    </div>
                </div>

                {/* Today Income */}
                <div className="bg-black text-blue-50 rounded-lg p-4 flex justify-between items-center">
                    <p className="font-semibold">আজকের আয়:</p>
                    <p className="font-bold text-lg text-[#2899ff]">BDT 0.00</p>
                </div>

              
            </div>
        </main>
    );
};

export default FinanceHome;
