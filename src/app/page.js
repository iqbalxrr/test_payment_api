"use client";
import CheckInModal from "@/components/CheckInModal";
import GiftButton from "@/components/GiftButton";

import FinanceHome from "@/components/FinanceHome";
import HeroSlider from "@/components/HeroSlider";
import LiveActivity from "@/components/LiveActivity";
import Notice from "@/components/Notice";
import PopupWelcome from "@/components/PopupWelcome";
import TaskSection from "@/components/ProductsClient";
import { useState } from "react";
import Image from "next/image";

export default function Home() {
  const [openModal, setOpenModal] = useState(false);

  return (
    <div className="  bg-gradient-to-b from-[#629FE8] via-blue-100 to-blue-50  max-w-lg mx-auto min-h-screen">
      {openModal && <CheckInModal closeModal={() => setOpenModal(false)} />}

      {/* ---------------- HEADER ---------------- */}
      <header className=" pt-10 pb-2  text-center ">
        <h1 className="text-sm text-white font-bold">হোম</h1>
      </header>

      <PopupWelcome />
      <HeroSlider />
      <Notice />
      <FinanceHome />
      {/* <LiveActivity /> */}
      <TaskSection hideHeader={true} />

      <div id="app-container" className=" relative max-w-lg  mx-auto ">
        {/* Gift Icon → Only opens modal when clicked */}
        {/* <GiftButton onClickGift={() => setOpenModal(true)} /> */}
      </div>
    </div>
  );
}
