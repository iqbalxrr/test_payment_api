"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaVolumeUp, FaBolt, FaUserPlus, FaAward, FaGift } from "react-icons/fa"; 

// Generate BD number
const generateBDNumber = () => {
  const operators = ["013", "014", "015", "016", "017", "018", "019"];
  const op = operators[Math.floor(Math.random() * operators.length)];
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
      return Math.floor(Math.random() * (250 - 50 + 1)) + 50; 
  }
  if (type === 'new_member') {
    return Math.floor(Math.random() * (100 - 10 + 1)) + 10; 
  }
  return Math.floor(Math.random() * (5000 - 300 + 1)) + 300; 
};

const generateActivity = () => {
  const types = ["deposit", "withdraw", "return", "new_member"];
  const type = types[Math.floor(Math.random() * types.length)];
  const amount = generateAmount(type); 

  let maskedNum;
  if (type === 'new_member' && Math.random() > 0.5) {
      maskedNum = "ID 131*****310" 
  } else {
      maskedNum = hideNumber(generateBDNumber());
  }

  return {
    id: Math.random().toString(36).substr(2, 9),
    number: maskedNum,
    amount,
    type,
    time: new Date().toLocaleTimeString("en-GB"),
  };
};

const renderMessage = (item) => {
  const { type, number, amount } = item;
  switch (type) {
    case "deposit":
      return (
        <p className="text-[13px] text-slate-600 font-medium">
          <span className="font-bold text-[#4A90E2]">{number}</span> এখনই
          সফলভাবে <span className="font-black text-[#4A90E2]">৳{amount}</span> জমা
          দিয়েছেন।
        </p>
      );
    case "withdraw":
      return (
        <p className="text-[13px] text-slate-600 font-medium">
          <span className="font-bold text-pink-600">{number}</span> এখনই
          সফলভাবে <span className="font-black text-pink-600">৳{amount}</span> উত্তোলন
          করলেন।
        </p>
      );
    case "return":
      return (
        <p className="text-[13px] text-slate-600 font-medium">
          অভিনন্দন! <span className="font-bold text-green-600">{number}</span> এখনই
          রিটার্ন থেকে <span className="font-black text-green-600">৳{amount}</span> পেলেন।
        </p>
      );
    case "new_member":
      return (
        <p className="text-[13px] text-slate-600 font-medium">
          <span className="font-bold text-orange-500">{number}</span> এর জন্য
          <span className="font-black text-orange-500"> ৳{amount} </span> কমিশন
          সফলভাবে যুক্ত হয়েছে।
        </p>
      );
    default:
      return <p className="text-[13px] text-slate-600">নতুন একটি অ্যাক্টিভিটি ঘটলো।</p>;
  }
};

const renderIcon = (type) => {
  const iconBase = "w-8 h-8 rounded-full flex items-center justify-center shadow-sm border border-white";
  switch (type) {
    case "deposit":
      return <div className={`${iconBase} bg-blue-50 text-[#4A90E2]`}><FaBolt size={12} /></div>;
    case "withdraw":
      return <div className={`${iconBase} bg-pink-50 text-pink-600`}><FaGift size={12} /></div>;
    case "return":
      return <div className={`${iconBase} bg-green-50 text-green-600`}><FaAward size={12} /></div>;
    case "new_member":
      return <div className={`${iconBase} bg-orange-50 text-orange-500`}><FaUserPlus size={12} /></div>;
    default:
      return <div className={`${iconBase} bg-gray-50 text-gray-400`}><FaVolumeUp size={12} /></div>;
  }
};

const LiveActivity = () => {
  const [activities, setActivities] = useState(() => {
    const initial = [];
    for (let i = 0; i < 7; i++) initial.push(generateActivity());
    return initial;
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setActivities((prev) => {
        const newItem = generateActivity();
        const updated = [newItem, ...prev];
        return updated.slice(0, 10); 
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-6 py-4">
      <h2 className="text-xl font-black text-slate-800 mb-6">
        লাইভ অ্যাক্টিভিটি
      </h2>

      <div className="space-y-2 max-h-62 pl-6 overflow-hidden">
        <AnimatePresence>
          {activities.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, padding: 0 }}
              transition={{ duration: 0.4 }}
              className="flex items-start mb-4"
            >
              <div className="p-1 shrink-0 mt-0.5">
                {renderIcon(item.type)}
              </div>

              <div className="grow">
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