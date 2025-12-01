"use client";

export default function CheakInModal({ closeModal }) {

  const handleCheckin = async () => {
    const res = await fetch("/api/checkin", { method: "POST" });
    const data = await res.json();

    if (data.ok) {
      alert("🎉 আজকের বোনাস Claim হয়েছে!");
      closeModal();        // modal close
      window.location.reload(); // gift icon hide
    } else {
      alert(data.error);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/40 flex justify-center items-center z-[99999]"
    >
      <div className="bg-white rounded-xl p-5 max-w-xs w-full text-center shadow-lg">

        <h2 className="text-lg font-bold mb-3">Daily Check-in</h2>
        <p className="text-gray-600 mb-5">আজকের বোনাস Claim করুন</p>

        <button
          className="bg-green-600 text-white px-4 py-2 rounded-lg w-full"
          onClick={handleCheckin}
        >
          Claim Bonus
        </button>

        <button
          className="text-gray-500 mt-4 underline"
          onClick={closeModal}
        >
          Close
        </button>

      </div>
    </div>
  );
}
