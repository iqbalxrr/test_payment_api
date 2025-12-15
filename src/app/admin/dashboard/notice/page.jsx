"use client";
import { useState } from "react";
import Swal from "sweetalert2";
import { FaSave, FaSpinner } from 'react-icons/fa'; // Import icons for better UX

export default function AdminNotice() {
  // Use a more descriptive name for the state variable
  const [noticeText, setNoticeText] = useState("");
  // New state for handling loading/saving state
  const [isSaving, setIsSaving] = useState(false);

  const saveNotice = async () => {
    // Basic validation to prevent saving empty notices
    if (!noticeText.trim()) {
      Swal.fire("Error", "Notice cannot be empty.", "error");
      return;
    }

    setIsSaving(true); // Start loading state
    
    try {
      const res = await fetch("/api/admin/notice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Use the descriptive state variable
        body: JSON.stringify({ text: noticeText }),
      });

      if (res.ok) {
        // Clear the text area on successful save (optional, but good UX)
        // setNoticeText(""); 
        Swal.fire({
          icon: 'success',
          title: 'Saved!',
          text: 'Global notice has been updated successfully.',
          showConfirmButton: false,
          timer: 2000
        });
      } else {
        // Handle API errors more specifically
        const errorData = await res.json();
        Swal.fire("Error", errorData.message || "Failed to save notice. Please try again.", "error");
      }
    } catch (error) {
      console.error("Save Notice Error:", error);
      Swal.fire("Error", "A network error occurred. Please check your connection.", "error");
    } finally {
      setIsSaving(false); // End loading state
    }
  };

  return (
    // Updated container design for a more polished look
    <div className="max-w-xl mx-auto p-6 bg-gray-800 rounded-2xl shadow-2xl border border-gray-700">
      <h2 className="text-2xl text-white font-extrabold mb-4 border-b pb-2 border-cyan-600 flex items-center">
        <FaSave className="mr-2 text-cyan-500" /> Global Notice Management
      </h2>
      
      <p className="text-sm text-gray-400 mb-4">
        Enter the new text for the global announcement below.
      </p>

      <textarea
        value={noticeText}
        onChange={(e) => setNoticeText(e.target.value)}
        // Enhanced styling for the textarea
        className="w-full p-4 rounded-lg bg-gray-900/70 text-white border border-gray-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-y placeholder-gray-500"
        rows={6} // Increased rows for better writing experience
        placeholder="Write the important global notice text here..."
        disabled={isSaving} // Disable input while saving
      />
      
      <button
        onClick={saveNotice}
        // Conditional styling for the button (Saving/Ready state)
        className={`mt-4 w-full py-3 rounded-xl text-white font-bold text-lg shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 
          ${isSaving 
            ? 'bg-cyan-700 cursor-not-allowed opacity-75' 
            : 'bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 hover:shadow-cyan-500/50'
          }`}
        disabled={isSaving} // Disable button while saving
      >
        {isSaving ? (
          <>
            <FaSpinner className="animate-spin" />
            <span>Saving...</span>
          </>
        ) : (
          <>
            <FaSave />
            <span>Save Global Notice</span>
          </>
        )}
      </button>
      
      {/* Optional: Add a simple status message */}
      {isSaving && (
        <p className="text-center text-sm text-cyan-400 mt-2">Updating notice on the server...</p>
      )}
    </div>
  );
}