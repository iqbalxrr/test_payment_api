import React from 'react';
import { FaGlobe, FaHandsHelping, FaLightbulb, FaShieldAlt, FaTrophy, FaRocket } from 'react-icons/fa';

/**
 * 🌐 About Section Component (আমাদের সম্পর্কে - FAQ স্টাইল অনুসরণ করে ডিজাইন করা হয়েছে)
 */
const AboutSection = () => {
    return (
        // Main Container: ডার্ক ব্যাকগ্রাউন্ড, ম্যাক্স-উইডথ এবং প্যাডিং
        <div className="min-h-screen max-w-lg mx-auto pb-24 bg-color text-white">
            
            {/* Header: FAQ-এর মতো স্টিকি এবং গ্লসি হেডার */}
            <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center mb-6">
                <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400 tracking-wider">
                    আমাদের সম্পর্কে
                </h1>
            </header>

            <div className="p-5 space-y-8 ">

                {/* Introduction Block */}
                <div className="bg-slate-800/80 p-6 rounded-xl shadow-2xl border border-blue-600/50">
                    <p className="text-gray-300 leading-relaxed text-center italic">
                        আমরা একটি ডিজিটাল প্ল্যাটফর্ম যা সকল স্তরের ব্যবহারকারীদের জন্য **সহজ, নিরাপদ এবং স্বচ্ছ উপায়ে** আর্থিক স্বাধীনতা অর্জনের সুযোগ সৃষ্টি করে।
                    </p>
                </div>

                {/* 1. Vision and Mission (Focused Card) */}
                <div className="bg-[#10121b] p-6 rounded-xl shadow-inner shadow-black/50 border border-slate-700">
                    <h2 className="flex items-center text-xl font-extrabold text-purple-400 mb-4">
                        <FaLightbulb className="mr-3 text-2xl animate-pulse" /> আমাদের লক্ষ্য ও উদ্দেশ্য
                    </h2>
                    <p className="text-gray-400 leading-relaxed mb-4 border-b border-slate-700/50 pb-4">
                        আমাদের মূল লক্ষ্য হলো প্রযুক্তির সর্বোচ্চ ব্যবহার নিশ্চিত করে প্রতিটি ব্যবহারকারীকে একটি **স্থিতিশীল এবং দীর্ঘস্থায়ী আয়ের সুযোগ** প্রদান করা। আমরা বিশ্বাস করি, সঠিক প্ল্যাটফর্মের মাধ্যমে প্রত্যেকেই সফল বিনিয়োগকারী হয়ে উঠতে পারে।
                    </p>
                    
                    {/* Mission Points */}
                    <div className="space-y-2">
                        <MissionPoint icon={FaRocket} text="আর্থিক অন্তর্ভুক্তির মাধ্যমে সমাজে ইতিবাচক পরিবর্তন আনা।" color="text-red-400" />
                        <MissionPoint icon={FaTrophy} text="অল্প বিনিয়োগে সর্বোচ্চ রিটার্নের নিশ্চয়তা দেওয়া।" color="text-yellow-400" />
                        <MissionPoint icon={FaShieldAlt} text="ব্যবহারকারীদের জন্য একটি সুরক্ষিত ও বিশ্বস্ত পরিবেশ তৈরি করা।" color="text-green-400" />
                    </div>
                </div>

                {/* 2. Core Pillars (Grid Cards) */}
                <h3 className="text-xl font-bold text-gray-200 border-l-4 border-blue-500 pl-3 mt-8 mb-4">
                    আমাদের মূল প্রতিশ্রুতি
                </h3>
                <div className="grid grid-cols-1 gap-4">
                    
                    {/* Pillar 1: Security */}
                    <PillarCard 
                        icon={FaShieldAlt} 
                        title="শক্তিশালী নিরাপত্তা" 
                        description="আপনার ডেটা এবং বিনিয়োগের নিরাপত্তার জন্য আমরা শক্তিশালী এনক্রিপশন এবং উন্নত প্রযুক্তি ব্যবহার করি।" 
                        color="text-green-400"
                        bgClass="bg-green-900/20 hover:border-green-500"
                    />

                    {/* Pillar 2: Transparency */}
                    <PillarCard 
                        icon={FaGlobe} 
                        title="সম্পূর্ণ স্বচ্ছতা" 
                        description="প্রতিটি লেনদেন এবং আয়ের হিসাব সম্পূর্ণরূপে স্বচ্ছ। কোনো লুকানো চার্জ বা জটিলতা নেই।" 
                        color="text-yellow-400"
                        bgClass="bg-yellow-900/20 hover:border-yellow-500"
                    />

                    {/* Pillar 3: Support */}
                    <PillarCard 
                        icon={FaHandsHelping} 
                        title="দ্রুত গ্রাহক সেবা" 
                        description="আপনার যেকোনো জিজ্ঞাসা বা সমস্যার দ্রুত সমাধানের জন্য আমাদের সহায়তা দল সর্বদা প্রস্তুত।" 
                        color="text-blue-400"
                        bgClass="bg-blue-900/20 hover:border-blue-500"
                    />
                </div>

                {/* 4. Contact/Action */}
                <div className="text-center pt-4">
                    <p className="text-gray-400 mb-4">
                        আমাদের সম্পর্কে আরও জানতে বা কোনো প্রশ্ন থাকলে, আমাদের সাথে যোগাযোগ করুন।
                    </p>
                    <a 
                        href="/contact" // আপনার যোগাযোগ রুট দিন
                        className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 font-bold rounded-full transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/50"
                    >
                        যোগাযোগ করুন
                    </a>
                </div>

            </div>
        </div>
    );
};

// 💎 Helper Component for Mission Points
const MissionPoint = ({ icon: Icon, text, color }) => (
    <div className="flex items-start text-sm text-gray-300">
        <Icon className={`mt-1 mr-3 flex-shrink-0 ${color}`} />
        <p>{text}</p>
    </div>
);

// 💎 Helper Component for Pillars (Grid Cards)
const PillarCard = ({ icon: Icon, title, description, color, bgClass }) => (
    <div className={`p-4 rounded-lg border border-slate-700 ${bgClass} transition-all duration-300 shadow-md`}>
        <div className='flex items-center space-x-3 mb-2'>
            <Icon size={24} className={`${color}`} />
            <h3 className="text-lg font-bold text-white">{title}</h3>
        </div>
        <p className="text-sm text-gray-400 pl-8">{description}</p>
    </div>
);

export default AboutSection;