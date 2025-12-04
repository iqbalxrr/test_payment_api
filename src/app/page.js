"use client";
import CheckInModal from "@/components/CheckInModal";
import GiftButton from "@/components/GiftButton";
import FinanceHome from "@/components/FinanceHome";
import HeroSlider from "@/components/HeroSlider";
import LiveActivity from "@/components/LiveActivity";
import Notice from "@/components/Notice";
import PopupWelcome from "@/components/PopupWelcome";
import TaskSection from "@/components/Tasks";
import { useState } from "react";
import Image from "next/image";

export default function Home() {
  const [openModal, setOpenModal] = useState(false);

  return (
    <div className="max-w-lg mx-auto">
      {/* ---------------- HEADER ---------------- */}
      <header className="sticky top-0 z-50 pt-1 bg-gray-900/80 backdrop-blur-3xl text-center shadow-lg">
        <Image
          src="/amd.png"
          alt="Logo"
          width={120}
          height={40}
          className="mx-auto"
        />
      </header>

      <PopupWelcome />
      <HeroSlider />
      <Notice />
      <FinanceHome />
      <LiveActivity />
      <TaskSection />

      <div id="app-container" className=" relative max-w-lg mx-auto ">
        {/* Gift Icon → Only opens modal when clicked */}
        <GiftButton onClickGift={() => setOpenModal(true)} />
      </div>
    </div>
  );
}
