"use client";
import { useState, useEffect } from 'react';
import { FaTrophy, FaCheckCircle } from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';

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

const TaskCard = ({ target, reward, currentProgress, completed }) => {

   
    const safeProgress = Math.min(currentProgress, target);

 
    const progressPercentage = (safeProgress / target) * 100;

    return (
        <div className={`rounded-lg p-6 pb-4 text-white space-y-5 
            ${completed ? "bg-green-800/60 border border-green-500" : "bg-slate-800"}`}>

            <div className="flex justify-between items-center">
                <p className="text-lg text-gray-300">
                    {target} জন সরাসরি অধস্তনকে বিনিয়োগের জন্য আমন্ত্রণ জানান।
                </p>

                {completed && (
                    <FaCheckCircle size={28} className="text-green-400" />
                )}
            </div>

            <div className="flex justify-between items-center mt-4">
                <FaTrophy 
                    size={50} 
                    className={`${completed ? "text-green-300" : "text-[#2899ff]"}`} 
                />
                <div className="text-right">
                    <p className="text-sm text-gray-400">মিশনের পুরস্কার</p>
                    <p className={`text-2xl font-bold 
                        ${completed ? "text-green-300" : "text-[#2899ff]"}`}>
                        ৳{reward.toLocaleString('en-IN')}
                    </p>
                    {completed && (
                        <p className="text-green-400 text-sm mt-1 font-semibold">
                            পুরস্কার সংগ্রহ করা হয়েছে
                        </p>
                    )}
                </div>
            </div>

            <div>
                <div className="overflow-hidden h-2.5 rounded-full bg-gray-700">
                    <div 
                        style={{ width: `${progressPercentage}%` }} 
                        className={`h-full rounded-full transition-all duration-500 
                        ${completed ? "bg-green-400" : "bg-[#2899ff]"}`}
                    ></div>
                </div>

                {/* ❗ এখানে safeProgress ব্যবহার করা হচ্ছে */}
                <p className="text-right mt-2 font-mono text-sm text-gray-400">
                    {safeProgress} / {target}
                </p>
            </div>

        </div>
    );
};


const TaskSection = () => {
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();  

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);


    // if (!user && !isLoading) {
    //     return (
    //         <div className="text-white text-center mt-10"> ব্যবহারকারীর তথ্য পাওয়া যায়নি!</div>
    //     );
    // }

    const currentProgress = user?.level1DepositCount || 0;

    // console.log("User in TaskSection:", user);

    const completedMilestones = user?.tasksCompleted
        ?.filter(t => t.type === "level1-milestone")
        ?.map(t => t.milestone) || [];

    return (
        <div className="min-h-screen max-w-lg mx-auto bg-slate-900 p-5 pb-24">
            <h1 className="text-xl font-bold text-white mb-6 ">টাস্ক মিশন</h1>

            <div className="grid grid-cols-1 gap-6">

                {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="bg-slate-900 rounded-lg p-6 pb-4 animate-pulse h-40"></div>
                    ))
                ) : (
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
