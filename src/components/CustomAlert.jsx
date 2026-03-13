"use client";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";

export default function CustomAlert({ message, type = "success", duration = 2000, onClose }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Trigger mount and animation
    const mountTimer = setTimeout(() => {
      setIsMounted(true);
      setTimeout(() => setIsVisible(true), 10);
    }, 0);

    // Auto close
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 100); // Wait for fade out
    }, duration);

    return () => {
      clearTimeout(mountTimer);
      clearTimeout(timer);
    };
  }, [duration, onClose]);

  if (!isMounted) return null;

  const icons = {
    success: <FiCheckCircle className="" size={20} />,
    error: <FiAlertCircle className="" size={20} />,
    info: <FiInfo className="" size={20} />,
  };

  const bgColors = {
    success: "from-green-500/90 to-emerald-600/90",
    error: "from-red-500/90 to-rose-600/90",
    info: "from-blue-500/90 to-cyan-600/90",
  };

  return createPortal(
    <div className="fixed inset-0 z-9999 flex items-center justify-center pointer-events-none">
      <div
        className={`
          pointer-events-auto
          bg-linear-to-r ${bgColors[type]}
          text-white
          px-6 py-5
          rounded-lg
          shadow-2xl
          flex items-center gap-3
          max-w-[90vw]
          transition-all duration-300 ease-out
          ${isVisible ? "opacity-100 scale-100" : "opacity-0 scale-75"}
        `}
      >
        {icons[type]}
        <span className="text-sm font-bold tracking-wide">{message}</span>
      </div>
    </div>,
    document.body
  );
}
