"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaArrowDown, FaArrowUp } from "react-icons/fa";

// Generate BD number
const generateBDNumber = () => {
  const operators = ["013", "014", "015", "016", "017", "018", "019"];
  const op = operators[Math.floor(Math.random() * operators.length)];
  const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
  return "+88" + op + randomDigits;
};

// Hide number middle digits
const hideNumber = (number) => {
  return number.slice(0, 4) + "*****" + number.slice(-3);
};

// Generate integer amount for deposit/withdraw
const generateAmount = () => {
  return Math.floor(Math.random() * (5000 - 300 + 1)) + 300; // 300 to 5000
};

const LiveActivity = () => {
  const [activities, setActivities] = useState([]);

  const generateActivity = () => {
    const isDeposit = Math.random() > 0.5;
    const amount = generateAmount(); // integer

    const fullNum = generateBDNumber();
    const masked = hideNumber(fullNum);

    return {
      id: crypto.randomUUID(),
      number: masked,
      amount,
      type: isDeposit ? "deposit" : "withdraw",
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

  return (
    <div className="bg-gray-900 max-w-lg mx-auto p-5">
      <h2 className="text-xl font-bold text-white mb-3">
        লাইভ বিনিয়োগ ও উত্তোলন
      </h2>

      <div className="space-y-3 max-h-80 overflow-hidden">
        <AnimatePresence>
          {activities.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-between bg-gray-800 p-3 rounded-lg border border-gray-700"
            >
              <div>
                <p className="text-gray-200 text-sm">{item.number}</p>
                <p className="text-xs text-gray-500">{item.time}</p>
              </div>

              <div className="flex flex-col text-right">
                <div className="flex items-center gap-2 justify-end">
                  {item.type === "deposit" ? (
                    <FaArrowUp className="text-green-400" />
                  ) : (
                    <FaArrowDown className="text-red-400" />
                  )}

                  <span
                    className={`font-bold ${
                      item.type === "deposit"
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    BDT {item.amount}
                  </span>
                </div>

                <span
                  className={`text-xs font-semibold mt-1 ${
                    item.type === "deposit"
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {item.type === "deposit" ? "Deposit" : "Withdraw"}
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
