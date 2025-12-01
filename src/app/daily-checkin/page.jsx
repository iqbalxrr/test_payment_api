"use client";
import { useState } from "react";
import CheckInModal from "@/components/CheckInModal";

export default function DailyCheckInPage() {
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
      {/* Modal show */}
      {openModal && (
        <CheckInModal
          closeModal={() => setOpenModal(false)}
        />
      )}

      <div className="p-5">
        <h1>Daily Check-in Page</h1>

        {/* Modal open button */}
        <button
          onClick={() => setOpenModal(true)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Open Check-in Modal
        </button>
      </div>
    </>
  );
}
