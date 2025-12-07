"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaVolumeUp, FaBolt, FaUserPlus, FaAward, FaGift } from "react-icons/fa"; // নতুন আইকন

// --- ডেটা জেনারেটর ফাংশন (কার্যকারিতা অপরিবর্তিত) ---

// Generate BD number
const generateBDNumber = () => {
  const operators = ["013", "014", "015", "016", "017", "018", "019"];
  const op = operators[Math.floor(Math.random() * operators.length)];
  // 7 random digits for security/masking demo purposes
  const randomDigits = Math.floor(1000000 + Math.random() * 9000000); 
  return op + randomDigits.toString().slice(0, 7);
};

// Hide number middle digits
const hideNumber = (number) => {
  return number.slice(0, 4) + "*****" + number.slice(-3);
};

// Generate integer amount for deposit/withdraw/return
const generateAmount = (type) => {
  if (type === 'return') {
      return Math.floor(Math.random() * (250 - 50 + 1)) + 50; // Smaller return amounts
  }
  if (type === 'new_member') {
    return Math.floor(Math.random() * (100 - 10 + 1)) + 10; // Commission/bonus
  }
  return Math.floor(Math.random() * (5000 - 300 + 1)) + 300; // General deposit/withdraw
};

// --- মেইন কম্পোনেন্ট ---

const LiveActivity = () => {
  const [activities, setActivities] = useState([]);

  const generateActivity = () => {
    // 4 types of activities based on screenshot/common scenarios
    const types = ["deposit", "withdraw", "return", "new_member"];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const amount = generateAmount(type); 

    let maskedNum;
    // For 'new_member', sometimes use a name/ID instead of a number
    if (type === 'new_member' && Math.random() > 0.5) {
        maskedNum = "ID 131*****310" // স্ক্রিনশটের মতো ID বা নাম
    } else {
        maskedNum = hideNumber(generateBDNumber());
    }


    return {
      id: crypto.randomUUID(),
      number: maskedNum,
      amount,
      type,
      time: new Date().toLocaleTimeString("en-GB"),
    };
  };

  useEffect(() => {
    // Initialize with 7 items
    const initial = [];
    for (let i = 0; i < 7; i++) initial.push(generateActivity());
    setActivities(initial);

    // Infinite auto update every 2 seconds
    const interval = setInterval(() => {
      setActivities((prev) => {
        const newItem = generateActivity();
        const updated = [newItem, ...prev];
        return updated.slice(0, 10); // keep max 10 items
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // 🌟 ডিজাইন এনহ্যান্সমেন্ট: মেসেজ কন্টেন্ট জেনারেটর
  const renderMessage = (item) => {
    const { type, number, amount } = item;

    switch (type) {
      case "deposit":
        return (
          <p className="text-sm text-white">
            <span className="font-semibold text-green-400">{number}</span> এখনই
            সফলভাবে <span className="font-bold text-green-400">৳{amount}</span> জমা
            দিয়েছেন।
          </p>
        );
      case "withdraw":
        return (
          <p className="text-sm text-white">
            <span className="font-semibold text-red-400">{number}</span> এখনই
            সফলভাবে <span className="font-bold text-red-400">৳{amount}</span> উত্তোলন
            করলেন।
          </p>
        );
      case "return":
        return (
          <p className="text-sm text-white">
            অভিনন্দন! <span className="font-semibold text-green-400">{number}</span> এখনই
            বিনিয়োগ রিটার্ন থেকে <span className="font-bold text-green-400">৳{amount}</span> পেলেন।
          </p>
        );
      case "new_member":
        return (
          <p className="text-sm text-white">
            <span className="font-semibold text-yellow-400">{number}</span> এর জন্য
            <span className="font-bold text-yellow-400"> ৳{amount} </span> কমিশন
            সফলভাবে যুক্ত হয়েছে।
          </p>
        );
      default:
        return <p className="text-sm text-white">নতুন একটি অ্যাক্টিভিটি ঘটলো।</p>;
    }
  };
  
  // 🌟 ডিজাইন এনহ্যান্সমেন্ট: আইকন জেনারেটর
  const renderIcon = (type) => {
    switch (type) {
      case "deposit":
        return <FaBolt className="text-green-400" size={16} />;
      case "withdraw":
        return <FaGift className="text-red-400" size={16} />;
      case "return":
        return <FaAward className="text-green-400" size={16} />;
      case "new_member":
        return <FaUserPlus className="text-yellow-400" size={16} />;
      default:
        return <FaVolumeUp className="text-gray-400" size={16} />;
    }
  };

  return (
    <div className="px-4 ">
      <h2 className="text-xl font-extrabold text-white bg-clip-text  mb-3  pb-2">
        লাইভ অ্যাক্টিভিটি ফিড
      </h2>

      <div className="space-y-2 max-h-62 pl-6 overflow-hidden">
        <AnimatePresence>
          {activities.map((item) => (
            // 🌟 ডিজাইন এনহ্যান্সমেন্ট: চ্যাট বাবল স্টাইল
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, padding: 0 }}
              transition={{ duration: 0.4 }}
              className="flex items-start  "
            >
              {/* ভলিউম/অ্যাক্টিভিটি আইকন */}
              <div className="p-1  flex-shrink-0 mt-0.5">
                {renderIcon(item.type)}
              </div>

              {/* মেসেজ কন্টেন্ট */}
              <div className="flex-grow">
                {renderMessage(item)}
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {item.time}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LiveActivity;