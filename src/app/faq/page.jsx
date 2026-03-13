"use client";
import { useState } from 'react';
import { FaChevronDown, FaRegMoneyBillAlt, FaClock, FaUserPlus, FaLock, FaSignInAlt, FaQuestionCircle } from 'react-icons/fa';

// FAQ ডেটা
const faqData = [
  {
    id: 1,
    icon: FaRegMoneyBillAlt,
    color: "from-purple-500 to-pink-500",
    question: "১. কিভাবে টাকা আয় করবেন?",
    answer: [
      {
        title: "ক) বিনিয়োগের মাধ্যমে আয়:",
        text: "আয়ের জন্য প্ল্যাটফর্মে থাকা যেকোনো পণ্য বা প্যাকেজ নির্বাচন করুন। আপনার বিনিয়োগ অনুযায়ী প্রতিদিন নির্দিষ্ট রিটার্ন আপনার ব্যালেন্সে যোগ হবে। ছোট বিনিয়োগ দিয়ে শুরু করলে ঝুঁকি কম থাকে এবং আপনি ধীরে ধীরে আয় বাড়াতে পারবেন। যখন রিটার্ন ১২০ টাকার বেশি হবে, তখন তা আপনার ব্যালেন্স থেকে সহজে উত্তোলন করতে পারবেন।",
        highlight: "বোনাস উত্তোলন: রিটার্ন ১২০ টাকার বেশি হলে উত্তোলনযোগ্য।"
      },
      {
        title: "খ) রেফারেল লিঙ্কের মাধ্যমে আয়:",
        text: "আপনার রেফারেল লিঙ্কটি বন্ধু বা সদস্যদের সাথে শেয়ার করুন। তারা আপনার লিঙ্ক ব্যবহার করে রেজিস্টার ও সফলভাবে জমা দিলে, সেই অনুযায়ী আপনার কমিশন স্বয়ংক্রিয়ভাবে যুক্ত হবে। এটি একটি সহজ ও স্থায়ী উপায় আয় বাড়ানোর জন্য।",
        highlight: "কমিশন: সফল রেজিস্টার ও জমার উপর স্বয়ংক্রিয়ভাবে যুক্ত হবে।"
      }
    ],
  },
  {
    id: 2,
    icon: FaClock,
    color: "from-blue-500 to-cyan-500",
    question: "২. পেমেন্ট ব্যালেন্সে যোগ হচ্ছে না",
    answer: [
        {
            text: "যদি আপনার জমা করা টাকা আপনার ব্যালেন্সে না আসে, তাহলে কাস্টমার সাপোর্টের সাথে যোগাযোগ করুন। তারা আপনার পেমেন্টের তথ্য যাচাই করবে এবং সমস্যার সমাধান করবে। কখনো কখনো ব্যালেন্সে যোগ হতে সময় লাগতে পারে, তাই দয়া করে ধৈর্য ধরুন।",
            highlight: "জরুরি: কাস্টমার সাপোর্টের সাথে যোগাযোগ করুন।"
        }
    ],
  },
  {
    id: 3,
    icon: FaClock,
    color: "from-emerald-500 to-teal-500",
    question: "৩. প্রত্যাহার প্রক্রিয়াকরণ",
    answer: [
        {
            text: "উত্তোলনের জন্য আবেদন করার পর সাধারণত টাকা দ্রুত প্রক্রিয়াকরণ হয়। কিন্তু মাঝে মাঝে ব্যাংক বা নেটওয়ার্কের কারণে কিছুটা বিলম্ব হতে পারে। এটি স্বাভাবিক এবং চিন্তার কোনো কারণ নেই। প্রক্রিয়া সম্পন্ন হলে টাকা আপনার নির্ধারিত একাউন্টে পৌঁছে যাবে।",
            highlight: "বিলম্ব: ব্যাংক বা নেটওয়ার্কের কারণে হতে পারে, ধৈর্য ধরুন।"
        }
    ],
  },
  {
    id: 4,
    icon: FaUserPlus,
    color: "from-orange-500 to-red-500",
    question: "৪. নিবন্ধন করলে কী সুবিধা পাবেন?",
    answer: [
        {
            text: "নিবন্ধন করার সঙ্গে সঙ্গে আপনি পাবেন এককালীন ১০০ টাকা বোনাস, যা আপনার প্রথম বিনিয়োগের সময় ব্যবহার করতে পারবেন। এটি নতুন ব্যবহারকারীদের জন্য একটি দ্রুত শুরু করার সুযোগ।",
            highlight: "স্বাগতম বোনাস: এককালীন ১০০ টাকা।"
        }
    ],
  },
  {
    id: 5,
    icon: FaLock,
    color: "from-violet-500 to-purple-500",
    question: "৫. পাসওয়ার্ড পরিবর্তন কিভাবে করব?",
    answer: [
        {
            text: "বর্তমানে পাসওয়ার্ড পরিবর্তন বা রিসেটের সুবিধা নেই। যদি আপনার পাসওয়ার্ড পরিবর্তন করার প্রয়োজন হয়, তাহলে অবশ্যই কাস্টমার সাপোর্টের সাথে যোগাযোগ করুন। আপনার পাসওয়ার্ড এবং একাউন্টের তথ্য সর্বদা নিরাপদে সংরক্ষণ করুন এবং কারো সাথে শেয়ার করবেন না।",
            highlight: "গুরুত্বপূর্ণ: পাসওয়ার্ড পরিবর্তন/রিসেটের জন্য কাস্টমার সাপোর্টের সাথে যোগাযোগ করুন। কাস্টমার সাপোর্ট কখনোই আপনার পাসওয়ার্ড চাইবে না।"
        }
    ],
  },
  {
    id: 6,
    icon: FaSignInAlt,
    color: "from-pink-500 to-rose-500",
    question: "৬. অ্যাকাউন্টে লগইন সমস্যা",
    answer: [
        {
            text: "যদি আপনার অ্যাকাউন্টে লগইন করতে সমস্যা হয়, প্রথমে নিশ্চিত করুন যে নিবন্ধিত অ্যাকাউন্ট নম্বর এবং পাসওয়ার্ড সঠিকভাবে দেওয়া হয়েছে। তথ্যগুলো একদম ঠিক না হলে লগইন সম্ভব হবে না। এছাড়া, নিরাপত্তার জন্য আপনার লগইন তথ্য কখনো কারো সঙ্গে শেয়ার করবেন না।",
            highlight: "পরামর্শ: অ্যাকাউন্ট নম্বর এবং পাসওয়ার্ড সঠিকভাবে যাচাই করুন।"
        }
    ],
  },
  {
    id: 7,
    icon: FaRegMoneyBillAlt,
    color: "from-amber-500 to-yellow-500",
    question: "৭. দৈনিক পুরস্কার কী ধরনের?",
    answer: [
        {
            text: "প্রতিদিন লগইন বা চেক-ইন করলে আপনি পাবেন ১০ টাকা দৈনিক বোনাস, যা আপনার আয়ের সাথে যুক্ত হবে এবং নিয়মিত আয়ের সুযোগ বাড়াবে।",
            highlight: "দৈনিক বোনাস: প্রতিদিন লগইন বা চেক-ইন করলে ১০ টাকা।"
        }
    ],
  },
];

/**
 * ❓ সিঙ্গেল FAQ আইটেম কম্পোনেন্ট
 */
const FaqItem = ({ item, isOpen, toggleFaq, index }) => {
    const Icon = item.icon;

    return (
        <div 
            className="relative"
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="relative bg-white rounded-2xl shadow-lg transition-all duration-300 overflow-hidden">
                {/* Question Header */}
                <button
                    className="flex justify-between items-center w-full p-5 text-left focus:outline-none"
                    onClick={() => toggleFaq(item.id)}
                >
                    <div className="flex items-center gap-4 flex-1">
                        {/* Icon with Gradient Background */}
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-md transition-transform duration-300`}>
                            <Icon size={22} className="text-white" />
                        </div>
                        
                        <span className="text-base font-bold text-gray-800 transition-colors duration-300">
                            {item.question}
                        </span>
                    </div>
                    
                    {/* Chevron Icon */}
                    <div className={`w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center transition-all duration-300 ${isOpen ? 'rotate-180 bg-blue-100' : ''}`}>
                        <FaChevronDown size={16} className={`${isOpen ? 'text-blue-600' : 'text-gray-500'}`} />
                    </div>
                </button>

                {/* Answer Content */}
                <div
                    className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}
                >
                    <div className="px-5 pb-5 pt-0">
                        <div className="border-t border-gray-100 pt-4 space-y-3">
                            {item.answer.map((ans, idx) => (
                                <div key={idx} className="space-y-2">
                                    {ans.title && (
                                        <p className="text-sm font-bold text-blue-600">{ans.title}</p>
                                    )}
                                    <p className="text-sm text-gray-600 leading-relaxed">{ans.text}</p>
                                    {ans.highlight && (
                                        <div className={`mt-2 p-3 rounded-lg bg-gradient-to-r ${item.color} bg-opacity-10 border-l-4 border-blue-500`}>
                                            <p className="text-xs font-semibold text-blue-700">
                                                {ans.highlight}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * 🌐 FAQ Main Component
 */
const FaqSection = () => {
    const [openId, setOpenId] = useState(null);

    const toggleFaq = (id) => {
        setOpenId(openId === id ? null : id);
    };

    return (
        <div className="min-h-screen max-w-lg mx-auto pb-24 bg-gradient-to-b from-[#4A90E2] via-blue-100 to-blue-50 relative overflow-hidden">
            {/* Floating Background Elements */}
            <div className="absolute top-20 left-10 w-32 h-32 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute top-40 right-10 w-32 h-32 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-20 w-32 h-32 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

            {/* Header */}
            <header className="">
                <div className="pt-10 px-5">
                    <div className="flex items-center justify-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                            <FaQuestionCircle size={16} className="text-white" />
                        </div>
                        <h1 className="text-sm font-black text-white">
                            সাধারণ জিজ্ঞাসা
                        </h1>
                    </div>
                </div>
            </header>

            {/* FAQ List */}
            <div className="relative z-10 p-5 space-y-4">
                {faqData.map((item, index) => (
                    <FaqItem
                        key={item.id}
                        item={item}
                        index={index}
                        isOpen={openId === item.id}
                        toggleFaq={toggleFaq}
                    />
                ))}
            </div>

            {/* Custom Animations */}
            <style jsx>{`
                @keyframes blob {
                    0%, 100% {
                        transform: translate(0, 0) scale(1);
                    }
                    33% {
                        transform: translate(30px, -50px) scale(1.1);
                    }
                    66% {
                        transform: translate(-20px, 20px) scale(0.9);
                    }
                }
                .animate-blob {
                    animation: blob 7s infinite;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
                .animation-delay-4000 {
                    animation-delay: 4s;
                }
            `}</style>
        </div>
    );
};

export default FaqSection;