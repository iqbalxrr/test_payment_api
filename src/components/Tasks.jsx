"use client";
import { useState, useEffect } from 'react';
import { FaTrophy, FaCheckCircle, FaChevronRight } from 'react-icons/fa'; // নতুন আইকন যোগ করা হলো
import { useAuth } from '@/hooks/useAuth';

// 🌟 ডিজাইন এনহ্যান্সমেন্ট: প্রোগ্রেস বারের জন্য Gradient Color Define করা হয়েছে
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
 * 🏆 TaskCard Component
 * সিঙ্গেল টাস্ক বা মাইলস্টোন ডিসপ্লে করার জন্য কার্ড
 */
const TaskCard = ({ target, reward, currentProgress, completed }) => {

    // নিশ্চিত করা হচ্ছে progress যেন target-এর বেশি না হয়
    const safeProgress = Math.min(currentProgress, target);

    // progress এর শতাংশ গণনা করা
    const progressPercentage = (safeProgress / target) * 100;

    // 🌟 ডিজাইন এনহ্যান্সমেন্ট: কার্ডের স্টাইল
    const cardBaseClasses = "rounded-xl p-6 text-white transition-all duration-300 ease-in-out border border-transparent";
    const completedClasses = "bg-green-900/40 border-green-600 shadow-xl shadow-green-900/30";
    const pendingClasses = "bg-slate-800/80 backdrop-blur-sm shadow-2xl shadow-slate-900/60 hover:bg-slate-700/80";

    // 🌟 ডিজাইন এনহ্যান্সমেন্ট: Progress bar এবং Icon-এর রং নির্ধারণ
    const progressBarColor = completed ? COMPLETED_GRADIENT : PROGRESS_GRADIENT;
    const trophyColor = completed ? "text-green-400" : "text-[#00c6ff]";
    const rewardTextColor = completed ? "text-green-300" : "text-[#00c6ff]";

    return (
        <div className={`${cardBaseClasses} ${completed ? completedClasses : pendingClasses}`}>

            {/* 🎯 টাস্ক বর্ণনা এবং স্ট্যাটাস */}
            <div className="flex justify-between items-start mb-5">
                <p className="text-lg font-semibold text-gray-200 leading-snug pr-4">
                    {target} জন সরাসরি অধস্তনকে বিনিয়োগের জন্য আমন্ত্রণ জানান
                </p>

                {completed ? (
                    <FaCheckCircle size={30} className="text-green-500 flex-shrink-0" />
                ) : (
                     <div className="p-1 bg-slate-700 rounded-full flex items-center justify-center border border-slate-600 flex-shrink-0">
                         <FaChevronRight size={18} className="text-gray-400" />
                     </div>
                )}
            </div>

            {/* 🏆 পুরস্কারের বিবরণ */}
            <div className="flex justify-between items-center py-2 border-t border-b border-slate-700/50 my-4">
                <div className='flex items-center space-x-3'>
                    <FaTrophy 
                        size={36} 
                        className={`${trophyColor} transition-transform duration-300 ${completed ? "scale-110" : "animate-pulse"}`} 
                    />
                    <div className="text-left">
                        <p className="text-sm text-gray-400">মিশনের পুরস্কার</p>
                        <p className={`text-2xl font-extrabold ${rewardTextColor}`}>
                            ৳{reward.toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>
                
                {completed && (
                    <div className="text-right">
                         <p className="text-green-400 text-sm font-bold bg-green-900/50 px-3 py-1 rounded-full border border-green-700/50">
                            সংগৃহীত
                         </p>
                    </div>
                )}
            </div>

            {/* প্রোগ্রেস বার এবং সংখ্যা */}
            <div>
                {/* 🌟 ডিজাইন এনহ্যান্সমেন্ট: প্রোগ্রেস বারের উচ্চতা ও ডিজাইন */}
                <div className="overflow-hidden h-3.5 rounded-full bg-slate-700 shadow-inner shadow-black/20">
                    <div 
                        style={{ width: `${progressPercentage}%`, background: progressBarColor }} 
                        className={`h-full rounded-full transition-all duration-700 ease-out`}
                    ></div>
                </div>

                <div className="flex justify-between items-center mt-2">
                    <p className="text-sm font-semibold text-gray-400">প্রগতি</p>
                    {/* ❗ এখানে safeProgress ব্যবহার করা হচ্ছে */}
                    <p className="font-mono text-sm font-bold text-gray-300">
                        {safeProgress} / {target}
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
    const { user } = useAuth(); // Assume useAuth provides user data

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