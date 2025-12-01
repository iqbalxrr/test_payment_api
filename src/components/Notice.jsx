
"use client";
import { FiCpu } from "react-icons/fi"; 

const Notice = () => {
    const scrollingText = "ইন্টেলের অনলাইন রিসোর্স ইন্টিগ্রেশনে যোগদানের জন্য আপনাকে স্বাগতম। আপনার ডিভাইসের আয় সময়মতো সংগ্রহ করতে ভুলবেন না।";

    return (
        <main className=" max-w-lg mx-auto bg-gray-900">
            <div className="w-full px-4 ">
                <div className="bg-yellow-400 p-0.5 rounded-full">
                    <div className="bg-black rounded-full flex items-center">
                        
                        <div className="flex shrink-0 p-0.5 ml-1">
                            <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center">
                                <FiCpu size={24} className="text-blue-600" />
                            </div>
                        </div>

                        <div className="flex-grow overflow-hidden pr-3">
                            <marquee behavior="scroll" direction="left" scrollamount="8">
                                <div className="py-2">
                                    <span className="text-xl text-white font-semibold">
                                        {scrollingText}
                                    </span>
                                </div>
                            </marquee>
                        </div>

                    </div>
                </div>
            </div>
        </main>
    );
};

export default Notice;