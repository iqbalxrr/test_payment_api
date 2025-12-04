"use client";

import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import Swal from "sweetalert2";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

// SweetAlert2 Toast
const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export default function CheckInModal({ closeModal }) {
  const [showClickAnimation, setShowClickAnimation] = useState(false);

  const rewardAmount = 12;

  const handleCheckin = async () => {

    setShowClickAnimation(true);

    setTimeout(async () => {
      const res = await fetch("/api/checkin", { method: "POST" });
      const data = await res.json();

      if (data.ok) {
        Toast.fire({
          icon: "success",
          title: "বোনাস Claim হয়েছে!",
        });

        closeModal();
        setTimeout(() => window.location.reload(), 1000);
      } else {
        Toast.fire({
          icon: "error",
          title: data.error || "কিছু সমস্যা হয়েছে",
        });
      }
    }, 1500);
  };

  return (
    <div
      onClick={closeModal}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[99999] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-gradient-to-b from-orange-400 to-amber-500 rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center text-white"
        style={{ textShadow: "1px 1px 3px rgba(0,0,0,0.2)" }}
      >
        {/* Close Button */}
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
        >
          <FiX size={24} />
        </button>

        {/* TOP LOTTIE ANIMATION (NO JSON FILE) */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2">
          <DotLottieReact
            src="https://lottie.host/827ae2d7-59db-49c3-ae0c-332f73394d9e/wiH3OZWt14.lottie"
            loop
            autoplay
            style={{ width: "300px", height: "300px" }}
          />
        </div>

        {/* CLICK ANIMATION OVERLAY */}
        {showClickAnimation && (
          <div className="absolute -top-30 inset-0 flex items-center justify-center  rounded-2xl z-50">
            <DotLottieReact
              src="https://lottie.host/efcfd9d4-7175-45b2-a2ca-0742ca55aea9/UH9Kko5wVs.lottie"
              loop
              autoplay
              style={{ width: "350px", height: "900px" }}
            />
          </div>
        )}

        <div className="mt-16">
          <h2 className="text-xl font-bold tracking-wide">
            চেক-ইন টাস্কটি সম্পূর্ণ করুন
          </h2>

          <div className="my-6">
            <div className="bg-amber-400 rounded-t-lg py-2 font-semibold">
              আপনি পেয়েছেন
            </div>
            <div className="bg-white text-amber-900 text-3xl font-bold py-3 rounded-b-lg">
              BDT {rewardAmount}
            </div>
          </div>

          <button
            onClick={handleCheckin}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold py-3 rounded-full shadow-lg"
          >
            নিশ্চিত করুন
          </button>
        </div>
      </div>
    </div>
  );
}
