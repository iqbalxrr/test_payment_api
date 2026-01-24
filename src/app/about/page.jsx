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
                        <p className="text-sm text-gray-900 leading-relaxed">
                            আমরা একটি আধুনিক ডিজিটাল বিনিয়োগ প্ল্যাটফর্ম যা ২০২০ সালে প্রতিষ্ঠিত হয়েছে। আমাদের লক্ষ্য হলো সকল স্তরের মানুষের জন্য সহজ, নিরাপদ এবং লাভজনক বিনিয়োগের সুযোগ সৃষ্টি করা। প্রযুক্তির সর্বোচ্চ ব্যবহার নিশ্চিত করে আমরা প্রতিটি ব্যবহারকারীকে একটি স্থিতিশীল এবং দীর্ঘস্থায়ী আয়ের সুযোগ প্রদান করছি।
                        </p>
                    </div>

                    {/* Timeline Entry 1 - Image */}
                    <div className="w-full h-56">
                        <Image 
                            src="/hero2.jpg" 
                            alt="2020-2021"
                            width={500}
                            height={550}
                            className="w-full h-full"
                        />
                    </div>

                    {/* Timeline Entry 1 - Content */}
                    <div className="p-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ২০২০ - ২০২১
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            প্রথম বছরে আমরা ১০,০০০+ ব্যবহারকারী অর্জন করেছি এবং সফলভাবে ৫০ কোটি টাকার বেশি লেনদেন সম্পন্ন করেছি। আমাদের প্ল্যাটফর্মে নিরাপত্তা এবং স্বচ্ছতা সর্বোচ্চ অগ্রাধিকার পেয়েছে। ব্যবহারকারীদের বিশ্বাস অর্জন করে আমরা দ্রুত বৃদ্ধি পেয়েছি এবং বাজারে একটি শক্তিশালী অবস্থান তৈরি করেছি।
                        </p>
                    </div>

                    {/* Timeline Entry 2 - Content First */}
                    <div className="px-5 pb-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ২০২২
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            এই বছরে আমরা আমাদের সেবা সম্প্রসারণ করেছি এবং নতুন বিনিয়োগ প্যাকেজ চালু করেছি। ব্যবহারকারীদের সংখ্যা দ্বিগুণ হয়েছে এবং আমরা ২৪/৭ কাস্টমার সাপোর্ট চালু করেছি। উন্নত প্রযুক্তি এবং নিরাপত্তা ব্যবস্থা যুক্ত করে আমরা ব্যবহারকারীদের আরও ভালো সেবা প্রদান করতে সক্ষম হয়েছি।
                        </p>
                    </div>

                    {/* Timeline Entry 2 - Image */}
                    <div className="w-full h-48 relative">
                        <Image 
                            src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80" 
                            alt="2022"
                            fill
                            className="object-cover"
                        />
                    </div>

                    {/* Timeline Entry 3 - Image */}
                    <div className="w-full h-48 mt-5 relative">
                        <Image 
                            src="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80" 
                            alt="2023"
                            fill
                            className="object-cover"
                        />
                    </div>

                    {/* Timeline Entry 3 - Content */}
                    <div className="p-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ২০২৩
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            উন্নত নিরাপত্তা ব্যবস্থা এবং এআই-চালিত বিনিয়োগ পরামর্শ সেবা চালু করা হয়েছে। আমরা আন্তর্জাতিক মানের সার্টিফিকেশন অর্জন করেছি এবং ৫০,০০০+ সক্রিয় ব্যবহারকারী পেয়েছি। স্বয়ংক্রিয় লেনদেন প্রক্রিয়া এবং দ্রুত উত্তোলন সুবিধা চালু করে আমরা ব্যবহারকারীদের অভিজ্ঞতা আরও উন্নত করেছি।
                        </p>
                    </div>

                    {/* Timeline Entry 4 - Content First */}
                    <div className="px-5 pb-5">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            ২০২৪
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            মোবাইল অ্যাপ্লিকেশন লঞ্চ করা হয়েছে এবং রেফারেল প্রোগ্রাম চালু করা হয়েছে। আমরা ১,০০০ কোটি টাকার বেশি মোট লেনদেন অতিক্রম করেছি এবং দেশব্যাপী আমাদের সেবা সম্প্রসারণ করেছি। নতুন ফিচার এবং উন্নত ইউজার ইন্টারফেস যুক্ত করে আমরা ব্যবহারকারীদের জন্য আরও সহজ এবং সুবিধাজনক প্ল্যাটফর্ম তৈরি করেছি।
                        </p>
                    </div>

                    {/* Timeline Entry 4 - Image */}
                    <div className="w-full h-48">
                        <Image 
                            src="/hero7.jpg" 
                            alt="2024"
                            width={500}
                            height={500}
                            className="w-full h-full"
                        />
                    </div>

                    {/* Our Mission */}
                    <div className="p-5 pt-6">
                        <h3 className="text-lg font-black text-blue-600 mb-3">
                            আমাদের লক্ষ্য
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">
                            আমাদের মূল লক্ষ্য হলো প্রযুক্তির সর্বোচ্চ ব্যবহার নিশ্চিত করে প্রতিটি ব্যবহারকারীকে একটি স্থিতিশীল এবং দীর্ঘস্থায়ী আয়ের সুযোগ প্রদান করা। আমরা বিশ্বাস করি, সঠিক প্ল্যাটফর্মের মাধ্যমে প্রত্যেকেই সফল বিনিয়োগকারী হয়ে উঠতে পারে।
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