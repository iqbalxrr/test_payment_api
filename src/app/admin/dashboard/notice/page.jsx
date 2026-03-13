"use client";
import { useState } from "react";
import Swal from "sweetalert2";
import { FaSave, FaSpinner } from 'react-icons/fa'; // Import icons for better UX
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";

// API call
const updateNotice = async (data) => {
    const response = await api.post("/admin/notice", data);
    return response.data;
};

export default function AdminNotice() {
  // Use a more descriptive name for the state variable
  const [noticeText, setNoticeText] = useState("");

  const mutation = useMutation({
      mutationFn: updateNotice,
      onSuccess: () => {
          Swal.fire({
            icon: 'success',
            title: 'Saved!',
            text: 'Global notice has been updated successfully.',
            showConfirmButton: false,
            timer: 2000
          });
      },
      onError: (error) => {
          const errorMessage = error.response?.data?.message || "Failed to save notice. Please try again.";
          Swal.fire("Error", errorMessage, "error");
      }
  });

  const saveNotice = () => {
    // Basic validation to prevent saving empty notices
    if (!noticeText.trim()) {
      Swal.fire("Error", "Notice cannot be empty.", "error");
      return;
    }

    mutation.mutate({ text: noticeText });
  };

  const isSaving = mutation.isPending;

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