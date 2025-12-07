"use client";
import { useState, useEffect } from 'react';
import { FaTrophy, FaCheckCircle, FaChevronRight } from 'react-icons/fa'; // আইকন
import { useAuth } from '@/hooks/useAuth'; // ধরে নেওয়া হলো useAuth একটি কাস্টম হুক

// 🌟 ডিজাইন এনহ্যান্সমেন্ট: প্রোগ্রেস বারের জন্য Gradient Color Define করা হয়েছে
const PROGRESS_GRADIENT = "linear-gradient(to right, #2899ff, #00c6ff)";
const COMPLETED_GRADIENT = "linear-gradient(to right, #10b981, #34d399)"; 

const tasksData = [
    { id: 1, target: 3, reward: 60 },
    { id: 2, target: 10, reward: 230 },
    { id: 3, target: 25, reward: 570 },
    { id: 4, target: 50, reward: 1800 },
    { id: 5, target: 95, reward: 4000 },
    { id: 6, target: 195, reward: 9800 },
    { id: 7, target: 395, reward: 43000 },
    { id: 8, target: 795, reward: 152000 },
];

/**
 * 🏆 TaskCard Component (LEVEL-UP / MODERN BADGE STYLE)
 * সিঙ্গেল টাস্ক বা মাইলস্টোন ডিসপ্লে করার জন্য কার্ড
 */
const TaskCard = ({ target, reward, currentProgress, completed }) => {

    // নিশ্চিত করা হচ্ছে progress যেন target-এর বেশি না হয়
    const safeProgress = Math.min(currentProgress, target);

    // progress এর শতাংশ গণনা করা
    const progressPercentage = (safeProgress / target) * 100;

    // 🌟 ইউনিক ডিজাইন এনহ্যান্সমেন্ট: Modern Card Styles
    const cardBorder = completed 
        ? "border-green-600/50 shadow-green-900/30" 
        : "border-blue-600/50 shadow-blue-900/30";
        
    const innerBg = completed 
        ? "bg-green-900/30" 
        : "bg-[#10121b] hover:bg-[#151724]";

    const progressRingColor = completed ? "border-green-500" : "border-blue-500";
    const statusText = completed ? "text-green-400" : "text-blue-400";

    return (
        // Outer Card Wrapper
        <div className={`relative p-5 rounded-xl border-2 ${cardBorder} transition-all duration-300 ${innerBg} shadow-2xl overflow-hidden`}>
            
            {/* Background Decorations */}
            <div className={`absolute inset-0 opacity-10 blur-xl ${completed ? 'bg-green-500' : 'bg-blue-500'}`}></div>

            <div className="relative z-10 space-y-4">
                
                {/* 1. টাস্কের টাইটেল এবং প্রোগ্রেস রিং */}
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                    
                    {/* টাস্ক বর্ণনা */}
                    <p className="text-lg font-extrabold text-gray-100 pr-4">
                        {target} জন সরাসরি ডিপোজিট সদস্য
                    </p>

                    {/* প্রোগ্রেস রিং (Circular Progress) */}
                    <div className={`relative w-14 h-14  flex items-center justify-center rounded-full border-2 ${progressRingColor}`}
                         style={{
                             background: `conic-gradient(${completed ? '#10b981' : '#2899ff'} ${progressPercentage}%, #0e111a ${progressPercentage}%)`
                         }}
                    >
                        <div className="absolute w-12 h-12 bg-[#10121b] rounded-full flex items-center justify-center">
                            {/* প্রোগ্রেস পার্সেন্টেজকে উজ্জ্বল করা হলো */}
                            <span className="text-xs font-extrabold text-green-400"> 
                                {Math.floor(progressPercentage)}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. পুরস্কারের বিবরণ (Emphasized Section) */}
                <div className="flex justify-between items-center bg-[#080a14] rounded-lg p-3 border border-white/10 shadow-inner shadow-black/30">
                    <div className='flex items-center space-x-3'>
                        <FaTrophy 
                            size={32} 
                            className={`${completed ? 'text-yellow-400' : 'text-purple-400'} transition-transform duration-300 ${completed ? "scale-110" : ""}`} 
                        />
                        <div className="text-left">
                            <p className="text-xs text-gray-500 uppercase font-bold">মিশনের পুরস্কার</p>
                            <p className={`text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r ${completed ? "from-green-300 to-lime-500" : "from-purple-300 to-pink-500"}`}>
                                ৳{reward.toLocaleString('en-IN')}
                            </p>
                        </div>
                    </div>
                    
                    {/* টাস্ক স্ট্যাটাস ব্যাজ */}
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${completed ? 'bg-green-600/50 text-white' : 'bg-blue-600/50 text-white'}`}>
                        {completed ? (
                            <span className='flex items-center gap-1'>
                                <FaCheckCircle size={14} /> সম্পন্ন
                            </span>
                        ) : (
                            <span className='flex items-center gap-1'>
                                <FaChevronRight size={14} /> শুরু করুন
                            </span>
                        )}
                    </div>
                </div>

                {/* 3. প্রোগ্রেস সংখ্যা */}
                <div className="flex justify-between items-center pt-2">
                    <p className="text-sm font-semibold text-gray-500 uppercase">প্রয়োজনীয় প্রগতি</p>
                    <p className={`font-mono text-base font-bold ${statusText}`}>
                        {safeProgress} / {target} সদস্য
                    </p>
                </div>

            </div>
        </div>
    );
};


/**
 * 🌐 TaskSection Component
 * মেইন কন্টেইনার যা সব টাস্ক কার্ড দেখাবে
 */
const TaskSection = () => {
    const [isLoading, setIsLoading] = useState(true);
    // Warning: Assuming useAuth is defined elsewhere and provides user data. 
    // If not, you must provide a mock or import the actual hook.
    const { user } = useAuth(); 

    useEffect(() => {
        // সিমুলেটেড ডেটা লোডিং
        const timer = setTimeout(() => setIsLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    // ডামি ডেটা/প্রকৃত ডেটা থেকে প্রোগ্রেস নেওয়া
    const currentProgress = user?.level1DepositCount || 0;

    // কোন টাস্কগুলো ইতিমধ্যেই সম্পন্ন হয়েছে তার তালিকা
    const completedMilestones = user?.tasksCompleted
        ?.filter(t => t.type === "level1-milestone")
        ?.map(t => t.milestone) || [];

    return (
        // 🌟 ডিজাইন এনহ্যান্সমেন্ট: ব্যাকগ্রাউন্ডের রং পরিবর্তন এবং প্যাডিং
        <div className="min-h-screen p-5 pb-24 "> 
            <h1 className="text-2xl font-extrabold text-white mb-8 border-b border-slate-700/50 pb-3">
                টাস্ক মিশন
            </h1>

            <div className="grid grid-cols-1 gap-5">
                {/* লোডিং স্টেট */}
                {isLoading ? (
                    // 🌟 ডিজাইন এনহ্যান্সমেন্ট: উন্নত লোডিং স্কেলিটন
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="bg-slate-800 rounded-xl p-6 h-40 animate-pulse shadow-lg">
                            <div className="h-4 bg-slate-700 rounded w-3/4 mb-4"></div>
                            <div className="h-10 bg-slate-700 rounded w-full mb-4"></div>
                            <div className="h-3 bg-slate-700 rounded-full w-full"></div>
                        </div>
                    ))
                ) : (
                    // টাস্ক কার্ড রেন্ডারিং
                    tasksData?.map(task => {
                        const completed = completedMilestones?.includes(task?.target);

                        return (
                            <TaskCard
                                key={task.id}
                                target={task.target}
                                reward={task.reward}
                                currentProgress={currentProgress}
                                completed={completed}
                            />
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default TaskSection;