"use client";
import React from 'react';
import Image from 'next/image';

/**
 * 🌐 About Section Component - Blog Style
 */
const AboutSection = () => {
    return (
        <div className="min-h-screen max-w-lg mx-auto pb-24 bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50">
            {/* Header */}
            <header className="">
                <div className="pt-10 px-5 pb-6">
                    <h1 className="text-base font-black text-white text-center">
                        আমাদের সম্পর্কে
                    </h1>
                </div>
            </header>

            {/* Hero Image */}
            <div className="px-5 mb-6">
                <div className="w-full h-64 bg-white rounded-2xl overflow-hidden shadow-lg">
                    <Image 
                        src="/hero1.jpg" 
                        alt="Company Building"
                        width={500}
                        height={500}
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>

            {/* Main Content - Single White Card */}
            <div className="px-5">
                <div className=" overflow-hidden">
                    
                    {/* Section Title */}
                    <div className="p-5 pb-4 text-center">
                        <h2 className="text-xl font-black text-gray-900">
                            আমাদের ইতিহাস
                        </h2>
                    </div>

                    {/* Introduction Text */}
                    <div className="px-5 pb-5">
                        <p className="text-sm text-gray-900 leading-relaxed text-justify">
                            insitu একটি দীর্ঘকালীন এবং বিশ্বস্ত ডিজিটাল বিনিয়োগ প্ল্যাটফর্ম যা ১৯৯৪ সালে একদল দূরদর্শী উদ্যোক্তার হাত ধরে ক্ষুদ্র পরিসরে যাত্রা শুরু করে। দীর্ঘ ৩০ বছরের পথচলায় আমরা হাজারো মানুষের আস্থার প্রতীকে পরিণত হয়েছি। আমাদের মূল লক্ষ্য হলো বিনিয়োগকারীদের একটি স্বচ্ছ এবং নিরাপদ আর্থিক পরিবেশ প্রদান করা, যেখানে তারা নিশ্চিন্তে তাদের ভবিষ্যৎ গড়ে তুলতে পারে।
                        </p>
                    </div>

                    {/* Timeline Entry 1 - Image */}
                    <div className="w-full h-56">
                        <Image 
                            src="/hero2.jpg" 
                            alt="Founding 1994"
                            width={500}
                            height={550}
                            className="w-full h-full"
                        />
                    </div>

                    {/* Timeline Entry 1 - Content */}
                    <div className="p-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ১৯৯৪ - ২০০০: পথচলার শুরু
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed text-justify">
                            ১৯৯৪ সালে insitu-এর যাত্রা শুরু হয় ট্রেড এবং ইনভেস্টমেন্ট কনসালটেন্সি ফার্ম হিসেবে। প্রথম দশকে আমরা মূলত প্রাতিষ্ঠানিক বিনিয়োগকারীদের সাথে কাজ করেছি এবং বাজারে একটি শক্তিশালী ভিত্তি তৈরি করেছি। আমাদের সততা এবং গ্রাহক সেবার মান আমাদের দ্রুত পরিচিতি এনে দেয়।
                        </p>
                    </div>

                    {/* Timeline Entry 2 - Content */}
                    <div className="px-5 pb-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ২০০১ - ২০১০: আধুনিকীকরণ
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed text-justify">
                            নতুন শতাব্দীর শুরুতে আমরা আমাদের ব্যবসাকে প্রযুক্তিনির্ভর করতে শুরু করি। এই সময়ে আমরা ডাটা ড্রিভেন ইনভেস্টমেন্ট মডেল চালু করি যা আমাদের গ্রাহকদের আরও ঝুঁকিহীন লভ্যাংশ প্রদানে সাহায্য করে। ২০১০ সাল নাগাদ আমরা ডিজিটাল প্ল্যাটফর্মের পরিকল্পনা চূড়ান্ত করি।
                        </p>
                    </div>

                    {/* Timeline Entry 2 - Image */}
                    <div className="w-full h-48 relative">
                        <Image 
                            src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80" 
                            alt="Digitization"
                            fill
                            className="object-cover"
                        />
                    </div>

                    {/* Timeline Entry 3 - Image */}
                    <div className="w-full h-48 mt-5 relative">
                        <Image 
                            src="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80" 
                            alt="Innovation"
                            fill
                            className="object-cover"
                        />
                    </div>

                    {/* Timeline Entry 3 - Content */}
                    <div className="p-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ২০১১ - ২০২০: বিশ্বব্যাপী বিস্তার
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed text-justify">
                            এই দশকে insitu তার সেবাকে আন্তর্জাতিক মানে উন্নীত করে। আমরা অত্যাধুনিক নিরাপত্তা ব্যবস্থা (Cyber Security) এবং রিয়েল-টাইম ট্রেডিং সিস্টেম চালু করি। ২০২০ সালে করোনা মহামারীর সময়ে আমরা পুরোপুরি অনলাইন ভিত্তিক ফিনটেক সলিউশন নিয়ে আসি, যা সাধারণ মানুষের আয়ের প্রধান উৎস হয়ে দাঁড়ায়।
                        </p>
                    </div>

                    {/* Timeline Entry 4 - Content */}
                    <div className="px-5 pb-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ২০২১ - বর্তমান: ডিজিটাল বিপ্লব
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed text-justify">
                            বর্তমানে insitu একটি এআই-চালিত (AI-Powered) আধুনিক বিনিয়োগ প্ল্যাটফর্ম। উচ্চ নিরাপত্তার পাশাপাশি আমরা দিচ্ছি দ্রুততম লেনদেন এবং ২৪ ঘণ্টা কাস্টমার সাপোর্ট সুবিধা। ৩০ বছরের এই অভিজ্ঞতাই আমাদের করে তুলেছে বাজারের সবচেয়ে স্থিতিশীল এবং বিশ্বস্ত প্রতিষ্ঠান।
                        </p>
                    </div>

                    {/* Timeline Entry 4 - Image */}
                    <div className="w-full h-48">
                        <Image 
                            src="/hero7.jpg" 
                            alt="Vision 2025"
                            width={500}
                            height={500}
                            className="w-full h-full"
                        />
                    </div>

                    {/* Our Mission */}
                    <div className="p-5 pt-8">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            আমাদের লক্ষ্য ও দর্শন
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4 text-justify">
                            আমাদের মূল লক্ষ্য হলো প্রতিটি বিনিয়োগকারীকে আর্থিক স্বাধীনতা অর্জনে সাহায্য করা। আমরা বিশ্বাস করি, সততা এবং স্বচ্ছতাই দীর্ঘমেয়াদী সফলতার চাবিকাঠি। insitu-এর প্রতিটি পদক্ষেপ নেওয়া হয় গ্রাহকদের স্বার্থ রক্ষার কথা মাথায় রেখে।
                        </p>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li className="flex items-start">
                                <span className="text-blue-600 mr-2">•</span>
                                <span>আর্থিক অন্তর্ভুক্তির মাধ্যমে সমাজে ইতিবাচক পরিবর্তন আনা</span>
                            </li>
                            <li className="flex items-start">
                                <span className="text-blue-600 mr-2">•</span>
                                <span>অল্প বিনিয়োগে সর্বোচ্চ রিটার্নের নিশ্চয়তা প্রদান</span>
                            </li>
                            <li className="flex items-start">
                                <span className="text-blue-600 mr-2">•</span>
                                <span>ব্যবহারকারীদের জন্য একটি সুরক্ষিত ও বিশ্বস্ত পরিবেশ তৈরি করা</span>
                            </li>
                            <li className="flex items-start">
                                <span className="text-blue-600 mr-2">•</span>
                                <span>স্বচ্ছতা এবং সততার সাথে ব্যবসা পরিচালনা করা</span>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Section */}
                    <div className="p-5 pb-6">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white">
                            <h3 className="text-base font-black mb-2 text-center">
                                যোগাযোগ করুন
                            </h3>
                            <p className="text-xs text-center leading-relaxed opacity-90">
                                আমাদের সাথে যুক্ত হন এবং আপনার আর্থিক লক্ষ্য অর্জনের যাত্রা শুরু করুন। যেকোনো প্রশ্ন বা সহায়তার জন্য আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AboutSection;