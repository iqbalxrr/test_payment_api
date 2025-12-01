"use client";
import { useEffect, useState } from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export default function GiftButton({ onClickGift }) {
  const [left, setLeft] = useState(0);
  const [showGift, setShowGift] = useState(false);

  // Check today check-in status
  useEffect(() => {
    async function loadStatus() {
      const res = await fetch("/api/checkin/status");
      const data = await res.json();

      // Only control visibility — NOT MODAL
      setShowGift(!data.checked); 
    }
    loadStatus();
  }, []);

  // Position inside container
  useEffect(() => {
    const updatePos = () => {
      const c = document.getElementById("app-container");
      if (!c) return;

      const r = c.getBoundingClientRect();
      setLeft(r.left + 16);
    };

    updatePos();
    window.addEventListener("resize", updatePos);
    return () => window.removeEventListener("resize", updatePos);
  }, []);

  if (!showGift) return null;

  return (
    <div
      style={{ left }}
      onClick={onClickGift}
      className="fixed bottom-20 w-20 h-20 z-[9999] cursor-pointer"
    >
      <DotLottieReact
        src="https://lottie.host/e3a86227-ef8d-4588-b55f-890a1b23f01a/eTX6mE6tVp.lottie"
        loop
        autoplay
      />
    </div>
  );
}
