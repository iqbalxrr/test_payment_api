
"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function PaymentMethodsPage() {
  const [bKash, setBkash] = useState("");
  const [nagad, setNagad] = useState("");
  const [loading, setLoading] = useState(false);

  // Load Existing Methods
  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        const res = await fetch("/api/admin/payment-methods", {
          method: "GET",
          credentials: "include",
        });

        const data = await res.json();

        if (data.ok && data.data) {
          setBkash(data.data?.bKash?.number || "");
          setNagad(data.data?.nagad?.number || "");
        }
      } catch (err) {
        console.log("Load Error:", err);
      }
    };

    loadPaymentMethods();
  }, []);

  // Update Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bKash || !nagad) {
      Swal.fire("Error", "Both bKash & Nagad number required", "error");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/admin/payment-methods/update", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bKash, nagad }),
      });

      const data = await res.json();

      if (data.ok) {
        Swal.fire("Success", "Payment methods updated", "success");
      } else {
        Swal.fire("Error", data.error || "Something went wrong", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-lg mx-auto mt-10  p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-5 text-center">
        Manage Payment Methods
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* bKash */}
        <div>
          <label className="block font-semibold mb-1">bKash Number</label>
          <input
            type="text"
            value={bKash}
            onChange={(e) => setBkash(e.target.value)}
            className="w-full p-3 border rounded-md"
            placeholder="Enter bKash number"
          />
        </div>

        {/* Nagad */}
        <div>
          <label className="block font-semibold mb-1">Nagad Number</label>
          <input
            type="text"
            value={nagad}
            onChange={(e) => setNagad(e.target.value)}
            className="w-full p-3 border rounded-md"
            placeholder="Enter Nagad number"
          />
        </div>

        {/* Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-md font-bold hover:bg-blue-700 transition"
        >
          {loading ? "Updating..." : "Update Payment Methods"}
        </button>
      </form>
    </div>
  );
}
