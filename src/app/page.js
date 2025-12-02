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

export default function Home() {
  const [openModal, setOpenModal] = useState(false);

  return (
    <div className="">
      {openModal && <CheckInModal closeModal={() => setOpenModal(false)} />}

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
