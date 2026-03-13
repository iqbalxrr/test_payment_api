"use client";

import { useState } from "react";
import { FiX } from "react-icons/fi";
import Swal from "sweetalert2";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useCustomAlert } from "@/hooks/useCustomAlert";
import AlertContainer from "@/components/AlertContainer";

const submitCheckIn = async () => {
    const response = await api.post("/checkin");
    return response.data;
};

export default function CheckInModal({ closeModal }) {
  const [showClickAnimation, setShowClickAnimation] = useState(false);
  const { user } = useAuth();
  const rewardAmount = 10;
  const queryClient = useQueryClient();
  const { alerts, removeAlert, success, error } = useCustomAlert();

  const mutation = useMutation({
      mutationFn: submitCheckIn,
      onSuccess: (data) => {
          if (data.ok) {
            Toast.fire({
              icon: "success",
              title: "চেক-ইন টাস্কটি সম্পূর্ণ হয়েছে!",
            });
            closeModal();
            queryClient.invalidateQueries(["user"]); // Invalidate user data if needed
            setTimeout(() => window.location.reload(), 1000); // Reload for now as per original logic, though invalidation is better
          } else {
            Toast.fire({
              icon: "error",
              title: data.error || "কিছু সমস্যা হয়েছে",
            });
          }
      },
      onError: (error) => {
          const errorMessage = error.response?.data?.error || "কিছু সমস্যা হয়েছে";
          error(errorMessage);
      },
      onSettled: () => {
          // Additional cleanup if needed
      }
  });


  const handleCheckin = () => {
    if (!user) {
      window.location.href = "/signin";
      return;
    }

    setShowClickAnimation(true);

    // Add a slight delay to show animation before API call if desired, or just call immediately
    setTimeout(() => {
        mutation.mutate();
    }, 1500);
  };

  return (
    <>
      <div
        onClick={closeModal}
        className="fixed inset-0  flex items-center justify-center z-[99999] p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-gradient-to-b from-orange-400 to-amber-500 rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center text-white"
          style={{ textShadow: "1px 1px 3px rgba(0,0,0,0.2)" }}
        >
          {/* Close Button */}
          <button
            onClick={closeModal}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-[100]"
          >
            <FiX size={30} />
          </button>

          {/* Top Animation */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 pointer-events-none">
            <DotLottieReact
              src="https://lottie.host/827ae2d7-59db-49c3-ae0c-332f73394d9e/wiH3OZWt14.lottie"
              loop
              autoplay
              style={{ width: "300px", height: "300px" }}
            />
          </div>

          {/* Overlay Click Animation (FIXED: pointer-events none) */}
          {showClickAnimation && (
            <div
              className="absolute inset-0 flex items-center justify-center rounded-2xl z-[50]"
              style={{ pointerEvents: "none" }}
            >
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
              disabled={mutation.isPending}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold py-3 rounded-full shadow-lg disabled:opacity-75"
            >
              {mutation.isPending ? "অপেক্ষা করুন..." : "নিশ্চিত করুন"}
            </button>
          </div>
        </div>
      </div>
      <AlertContainer alerts={alerts} onRemove={removeAlert} />
    </>
  );
}
