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
    <div className=" bg-color max-w-lg mx-auto min-h-screen">
      {openModal && <CheckInModal closeModal={() => setOpenModal(false)} />}

        {/* ---------------- HEADER ---------------- */}
      <header className="sticky top-0 z-50 pt-1 max-w-lg mx-auto bg-gray-900/60 backdrop-blur-sm text-center shadow-lg">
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
