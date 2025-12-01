
"use client";
// Swiper React কম্পোনেন্ট এবং স্টাইল ইম্পোর্ট
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import Image from 'next/image';
import 'swiper/css';
import 'swiper/css/pagination';

import { FiTrendingUp, FiCheckCircle, FiLifeBuoy } from 'react-icons/fi';

// স্লাইডের ডেটা (ছবি, লেখা, আইকন)
const slideData = [
    {
        title: "Investment Plans",
        subtitle: "Boost your earnings with our top investment plans.",
        icon: <FiTrendingUp size={24} />,
        image: '/banner1.jpg',
    },
    {
        title: "Daily Checking",
        subtitle: "Complete daily tasks and earn consistent rewards.",
        icon: <FiCheckCircle size={24} />,
        image: '/banner2.jpg',
    },
    {
        title: "Support 24/7",
        subtitle: "Our team is here to help you 24/7 with any questions.",
        icon: <FiLifeBuoy size={24} />,
        image: '/banner3.jpg',
    },
];

const HeroSlider = () => {
    return (
        <div className="py-6 px-4 bg-slate-900 max-w-lg mx-auto">
            <Swiper
                modules={[Autoplay, Pagination]}
                spaceBetween={16}
                slidesPerView={'auto'}
                autoplay={{
                    delay: 3000,
                    disableOnInteraction: false,
                }}
                pagination={{
                    clickable: true,
                    renderBullet: function (index, className) {
                        return `<span class="${className} swiper-pagination-bullet-custom"></span>`;
                    },
                }}
                loop={true}
                className="mySwiper"
            >
                {slideData.map((slide, index) => (
                    <SwiperSlide key={index} className="rounded-2xl overflow-hidden" style={{ width: '85%', maxWidth: '400px' }}>
                        <div className="relative w-full aspect-[16/9] text-white">
                            {/* ব্যাকগ্রাউন্ড ইমেজ */}
                            <Image
                                src={slide.image}
                                alt={slide.title}
                                fill
                                style={{ objectFit: 'cover' }}
                                className="brightness-[0.4]" // ছবিকে ডার্ক করার জন্য
                                priority={index === 0}
                            />
                            {/* লেখার কন্টেন্ট */}
                            <div className="absolute inset-0 p-6 flex flex-col justify-end">
                                <div className="flex items-center gap-3">
                                    {slide.icon}
                                    <h2 className="text-2xl font-bold">{slide.title}</h2>
                                </div>
                                <p className="text-sm text-gray-300 mt-2">{slide.subtitle}</p>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default HeroSlider;