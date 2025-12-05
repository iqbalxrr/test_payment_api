"use client";
// Swiper React কম্পোনেন্ট এবং স্টাইল ইম্পোর্ট
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import Image from 'next/image';
import 'swiper/css';
import 'swiper/css/pagination';

import { FiTrendingUp, FiCheckCircle, FiLifeBuoy } from 'react-icons/fi';

// স্লাইডের ডেটা
const slideData = [
    {
        title: "বিনিয়োগ প্ল্যান",
        subtitle: "আমাদের সেরা বিনিয়োগ প্ল্যানের মাধ্যমে আপনার আয় বৃদ্ধি করুন।",
        icon: <FiTrendingUp size={24} />,
        image: '/img1.webp',
    },
    {
        title: "দৈনিক চেকিং",
        subtitle: "প্রতিদিন লগইন করুন এবং নিয়মিত পুরস্কার নিশ্চিত করুন।",
        icon: <FiCheckCircle size={24} />,
        image: '/img2.webp',
    },
    {
        title: "২৪/৭ সাপোর্ট",
        subtitle: "আপনার যেকোনো প্রশ্নের জন্য আমাদের টিম সবসময় প্রস্তুত।",
        icon: <FiLifeBuoy size={24} />,
        image: '/img3.webp',
    },
    {
        title: "নিরাপদ লেনদেন",
        subtitle: "আমাদের প্ল্যাটফর্মে আপনার সমস্ত লেনদেন সুরক্ষিত ও এনক্রিপ্টেড।",
        icon: <FiLifeBuoy size={24} />,
        image: '/img4.webp',
    },
    {
        title: "উন্নত প্রযুক্তি",
        subtitle: "সর্বাধুনিক প্রযুক্তির ব্যবহার করে দ্রুততম সেবা নিশ্চিত করা।",
        icon: <FiLifeBuoy size={24} />,
        image: '/img5.webp',
    },
];

const HeroSlider = () => {
    return (
        <div className="pb-4 pt-2 px-4 max-w-lg mx-auto relative">
            {/* Swiper Pagination Custom Styling 
              Note: এই স্টাইলগুলো গ্লোবাল CSS এ বা এখানেই `<style>` ট্যাগ ব্যবহার করে যোগ করতে হবে
              যাতে কাস্টম ক্লাসের ডিজাইন কার্যকর হয়।
            */}
            <style jsx global>{`
                .swiper-pagination-bullet {
                    background-color: #374151; /* Dark gray default */
                    opacity: 0.8;
                    transition: all 0.3s;
                    width: 8px;
                    height: 8px;
                }
                .swiper-pagination-bullet-active {
                    background-color: #06b6d4; /* Cyan */
                    width: 20px; /* Wider pill shape */
                    border-radius: 9999px; 
                    opacity: 1;
                    box-shadow: 0 0 10px #06b6d4; /* Neon glow effect */
                }
                .swiper-horizontal > .swiper-pagination-bullets, 
                .swiper-pagination-bullets.swiper-pagination-horizontal {
                    bottom: 0px !important; /* স্লাইডারের নিচে বুলেট পজিশন */
                }
            `}</style>


            <Swiper
                modules={[Autoplay, Pagination]}
                spaceBetween={16}
                slidesPerView={'auto'}
                autoplay={{
                    delay: 3500, // সামান্য বাড়ানো হলো
                    disableOnInteraction: false,
                }}
                pagination={{
                    clickable: true,
                    // custom bullet rendering এর দরকার নেই, আমরা CSS দিয়েই ডিজাইন করে ফেলেছি
                }}
                loop={true}
                className="mySwiper"
            >
                {slideData.map((slide, index) => (
                    <SwiperSlide 
                        key={index} 
                        // স্লাইডের চারপাশে হালকা গ্লোইং বর্ডার
                        className="relative p-[1px] rounded-2xl overflow-hidden bg-gradient-to-br from-cyan-500/30 to-purple-500/30 transition-shadow duration-300 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]" 
                        style={{ width: '85%', maxWidth: '400px' }}
                    >
                        <div className="relative w-full aspect-[16/9] text-white rounded-2xl overflow-hidden">
                            {/* ব্যাকগ্রাউন্ড ইমেজ */}
                            <Image
                                src={slide.image}
                                alt={slide.title}
                                fill
                                style={{ objectFit: 'cover' }}
                                className="brightness-[0.7] transition-transform duration-500 hover:scale-105" // হভার এ জুম ইফেক্ট
                                priority={index === 0}
                            />
                            
                           
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default HeroSlider;