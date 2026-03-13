"use client";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectCoverflow } from 'swiper/modules';
import Image from 'next/image';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';

import { FiTrendingUp, FiCheckCircle, FiLifeBuoy, FiShield, FiCpu } from 'react-icons/fi';

// স্লাইডের ডেটা
const slideData = [
    {
        title: "বিনিয়োগ প্ল্যান",
        subtitle: "আমাদের সেরা বিনিয়োগ প্ল্যানের মাধ্যমে আপনার আয় বৃদ্ধি করুন।",
        icon: <FiTrendingUp size={32} />,
        image: '/hero1.jpg',
        gradient: 'from-[#C9A24D]/90 via-[#0C2C2B]/80 to-[#0C2C2B]/95',
    },
    {
        title: "দৈনিক চেকিং",
        subtitle: "প্রতিদিন লগইন করুন এবং নিয়মিত পুরস্কার নিশ্চিত করুন।",
        icon: <FiCheckCircle size={32} />,
        image: '/hero2.jpg',
        gradient: 'from-[#0C2C2B]/90 via-[#C9A24D]/20 to-[#0C2C2B]/95',
    },
    {
        title: "২৪/৭ সাপোর্ট",
        subtitle: "আপনার যেকোনো প্রশ্নের জন্য আমাদের টিম সবসময় প্রস্তুত।",
        icon: <FiLifeBuoy size={32} />,
        image: '/hero3.jpg',
        gradient: 'from-[#C9A24D]/80 via-[#0C2C2B]/85 to-[#0C2C2B]/95',
    },
    {
        title: "উন্নত প্রযুক্তি",
        subtitle: "সর্বাধুনিক প্রযুক্তির ব্যবহার করে দ্রুততম সেবা নিশ্চিত করা।",
        icon: <FiCpu size={32} />,
        image: '/hero8.jpg',
        gradient: 'from-[#C9A24D]/85 via-[#0C2C2B]/80 to-[#0C2C2B]/95',
    },
    {
        title: "উন্নত প্রযুক্তি",
        subtitle: "সর্বাধুনিক প্রযুক্তির ব্যবহার করে দ্রুততম সেবা নিশ্চিত করা।",
        icon: <FiCpu size={32} />,
        image: '/hero7.jpg',
        gradient: 'from-[#C9A24D]/85 via-[#0C2C2B]/80 to-[#0C2C2B]/95',
    },
];

const HeroSlider = () => {
    return (
        <div className="pb-6 pt-3 px-4 max-w-lg mx-auto relative">
            {/* Custom Pagination Styling */}
            <style jsx global>{`
                @keyframes slideFloat {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-3px); }
                }
                
                .hero-slider-card {
                    animation: slideFloat 3s ease-in-out infinite;
                }
                
                .swiper-pagination-bullet {
                    background: rgba(255, 255, 255, 0.5);
                    opacity: 0.6;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    width: 8px;
                    height: 8px;
                    border: 1px solid rgba(255, 255, 255, 0.4);
                }
                
                .swiper-pagination-bullet-active {
                    background: rgba(255, 255, 255, 1);
                    width: 28px;
                    border-radius: 9999px; 
                    opacity: 1;
                    box-shadow: 
                        0 0 15px rgba(255, 255, 255, 0.8),
                        0 0 30px rgba(255, 255, 255, 0.5),
                        inset 0 1px 2px rgba(255, 255, 255, 0.3);
                    border: 1px solid rgba(255, 255, 255, 0.9);
                }
                
                .swiper-horizontal > .swiper-pagination-bullets, 
                .swiper-pagination-bullets.swiper-pagination-horizontal {
                    bottom: -4px !important;
                }
            `}</style>

            <Swiper
                modules={[Autoplay, Pagination, EffectCoverflow]}
                effect="coverflow"
                grabCursor={true}
                centeredSlides={true}
                slidesPerView={'auto'}
                coverflowEffect={{
                    rotate: 15,
                    stretch: 0,
                    depth: 150,
                    modifier: 1.5,
                    slideShadows: false,
                }}
                autoplay={{
                    delay: 4000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                }}
                pagination={{
                    clickable: true,
                }}
                loop={true}
                className="mySwiper"
            >
                {slideData.map((slide, index) => (
                    <SwiperSlide 
                        key={index} 
                        style={{ width: '90%', maxWidth: '420px' }}
                    >
                        <div className="hero-slider-card relative w-full aspect-[16/9] rounded overflow-hidden group">
                            {/* 3D Border Effect */}
                            <div className="absolute inset-0 rounded-2xl    p-[2px]">
                                <div className="relative w-full h-full rounded-lg   overflow-hidden bg-[#0C2C2B]">
                                    {/* Background Image */}
                                    <Image
                                        src={slide.image}
                                        alt={slide.title}
                                        fill
                                        style={{ objectFit: 'cover' }}
                                        className="transition-all duration-700 group-hover:scale-110 group-hover:brightness-75"
                                        priority={index === 0}
                                    />

                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default HeroSlider;