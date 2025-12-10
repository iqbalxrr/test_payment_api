

"use client";
import { useState } from 'react';
import { FaPlus, FaMinus, FaRegMoneyBillAlt, FaUsers, FaClock, FaUserPlus, FaLock, FaSignInAlt } from 'react-icons/fa';

// FAQ ডেটা
const faqData = [
  {
    id: 1,
    icon: FaRegMoneyBillAlt,
    question: "১. কিভাবে টাকা আয় করবেন?",
    answer: [
      {
        title: "ক) বিনিয়োগের মাধ্যমে আয়:",
        text: "আয়ের জন্য প্ল্যাটফর্মে থাকা যেকোনো পণ্য বা প্যাকেজ নির্বাচন করুন। আপনার বিনিয়োগ অনুযায়ী প্রতিদিন নির্দিষ্ট রিটার্ন আপনার ব্যালেন্সে যোগ হবে। ছোট বিনিয়োগ দিয়ে শুরু করলে ঝুঁকি কম থাকে এবং আপনি ধীরে ধীরে আয় বাড়াতে পারবেন। যখন রিটার্ন ১২০ টাকার বেশি হবে, তখন তা আপনার ব্যালেন্স থেকে সহজে উত্তোলন করতে পারবেন।",
        highlight: "বোনাস উত্তোলন: রিটার্ন ১৫০ টাকার বেশি হলে উত্তোলনযোগ্য।"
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
    question: "৫. পাসওয়ার্ড পরিবর্তন কিভাবে করব?",
    answer: [
        {
            text: "বর্তমানে পাসওয়ার্ড পরিবর্তন বা রিসেটের সুবিধা নেই। আপনার পাসওয়ার্ড এবং একাউন্টের তথ্য নিরাপদে সংরক্ষণ করুন। মনে রাখবেন—কাস্টমার সাপোর্ট কখনোই আপনার পাসওয়ার্ড চাইবে না।",
            highlight: "গুরুত্বপূর্ণ: পাসওয়ার্ড পরিবর্তন/রিসেটের সুবিধা বর্তমানে নেই।"
        }
    ],
  },
  {
    id: 6,
    icon: FaSignInAlt,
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
const FaqItem = ({ item, isOpen, toggleFaq }) => {
    const Icon = item.icon; // ডাইনামিক আইকন

    return (
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg shadow-xl border border-slate-700/50 hover:border-blue-500/50 transition-all duration-300">
            {/* Question Header */}
            <button
                className="flex justify-between items-center w-full p-4 text-left focus:outline-none"
                onClick={() => toggleFaq(item.id)}
            >
                <div className="flex items-center space-x-3">
                    <Icon size={20} className={isOpen ? "text-blue-400" : "text-gray-400"} />
                    <span className={`text-lg font-semibold transition-colors duration-300 ${isOpen ? 'text-blue-300' : 'text-white'}`}>
                        {item.question}
                    </span>
                </div>
                {isOpen ? (
                    <FaMinus size={18} className="text-blue-500 flex-shrink-0" />
                ) : (
                    <FaPlus size={18} className="text-gray-400 flex-shrink-0" />
                )}
            </button>

            {/* Answer Content */}
            <div
                className={`transition-max-height duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-[500px] opacity-100 p-4 pt-0' : 'max-h-0 opacity-0'}`}
            >
                <div className="border-t border-slate-700 pt-3">
                    {item.answer.map((ans, index) => (
                        <div key={index} className="mb-3 last:mb-0">
                            {ans.title && (
                                <p className="text-base font-bold text-blue-300 mb-1">{ans.title}</p>
                            )}
                            <p className="text-sm text-gray-300 leading-relaxed">{ans.text}</p>
                            {ans.highlight && (
                                <p className="text-xs mt-1 px-3 py-1 bg-blue-900/40 border-l-4 border-blue-500 text-blue-300 font-medium rounded-r">
                                    {ans.highlight}
                                </p>
                            )}
                        </div>
                    ))}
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
        <div className="min-h-screen max-w-lg mx-auto pb-24 bg-color">
           <header className="sticky top-0 z-50 py-4 bg-[#080a14]/80 backdrop-blur-xl border-b border-white/10 shadow-lg text-center">
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-violet-600 drop-shadow-lg tracking-wider">
               FAQ
            </h1>
        </header>

            <div className="max-w-3xl mx-auto p-5 space-y-4">
                {faqData.map((item) => (
                    <FaqItem
                        key={item.id}
                        item={item}
                        isOpen={openId === item.id}
                        toggleFaq={toggleFaq}
                    />
                ))}
            </div>
        </div>
    );
};

export default FaqSection;