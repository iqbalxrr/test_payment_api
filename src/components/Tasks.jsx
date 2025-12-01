
"use client";
import { useState, useEffect } from 'react';
import { FaTrophy } from 'react-icons/fa'; 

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

const TaskCard = ({ target, reward, currentProgress }) => {

    const progressPercentage = Math.min((currentProgress / target) * 100, 100);

    return (
        <div className="bg-slate-800 rounded-lg p-6 pb-4 text-white space-y-5">
            <p className="text-lg text-gray-300">
                {target} জন সরাসরি অধস্তনকে বিনিয়োগের জন্য আমন্ত্রণ জানান।
            </p>
            
            <div className="flex justify-between items-center mt-4">
                <FaTrophy size={50} className="text-yellow-400 drop-shadow-[0_4px_4px_rgba(250,204,21,0.2)]" />
                <div className="text-right">
                    <p className="text-sm text-gray-400">মিশনের পুরস্কার</p>
                    <p className="text-2xl font-bold text-yellow-400">৳{reward.toLocaleString('en-IN')}</p>
                </div>
            </div>

            <div>
                <div className="overflow-hidden h-2.5 text-xs flex rounded-full  bg-gray-700">
                    <div 
                        style={{ width: `${progressPercentage}%` }} 
                        className="rounded-full bg-yellow-400 transition-all duration-500"
                    ></div>
                </div>
                <p className="text-right mt-2 font-mono text-sm text-gray-400">{currentProgress} / {target}</p>
            </div>

        </div>
    );
};

const TaskSkeleton = () => (
    <div className="bg-slate-900 rounded-lg p-6 pb-4 space-y-5 max-w-lg mx-auto animate-pulse">
        <div className="h-6 bg-gray-700 rounded  mb-4"></div>
         <div className="flex justify-between items-center mt-4">
            <div className="w-12 h-12 bg-gray-700  rounded-full"></div>
            <div className="space-y-2 w-1/3">
                <div className="h-4 bg-gray-700 rounded"></div>
                <div className="h-8 bg-gray-700  rounded"></div>
            </div>
        </div>
        <div className="h-2.5 bg-gray-700 rounded-full"></div>
        
    </div>
);

const TaskSection = () => {
    const [isLoading, setIsLoading]  = useState(true);    
    const userLevel1Deposits = 25; 
    
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    
    return (
        <div className="min-h-screen max-w-lg mx-auto bg-slate-900 p-5 pb-24">
            <h1 className="text-xl font-bold text-white mb-6 ">টাস্ক মিশন</h1>
            <div className=" grid grid-cols-1  gap-6">
                {isLoading ? (
                    Array.from({ length: 4 }).map((_, index) => <TaskSkeleton key={index} />)
                ) : (
                    tasksData.map((task) => (
                        <TaskCard 
                            key={task.id}
                            target={task.target}
                            reward={task.reward}
                            currentProgress={userLevel1Deposits}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default TaskSection;