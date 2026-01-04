"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function PaymentMethodsPage() {
  const [bKashNumbers, setBkashNumbers] = useState([""]);
  const [nagadNumbers, setNagadNumbers] = useState([""]);
  const [loading, setLoading] = useState(false);

  // Load Existing Numbers (Array)
  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        const res = await fetch("/api/admin/payment-methods", {
          method: "GET",
          credentials: "include",
        });

        const json = await res.json();

        if (json.ok && json.data) {
          setBkashNumbers(json.data.bKash || [""]);
          setNagadNumbers(json.data.nagad || [""]);
        }
      } catch (err) {
        // console.log("Load error", err);
      }
    };

    loadPaymentMethods();
  }, []);

  // Add New Input Field
  const addField = (set, list) => {
    set([...list, ""]);
  };

  // Remove Field
  const removeField = (set, list, index) => {
    if (list.length === 1) return; // কমপক্ষে ১টা রাখবে
    const newList = list.filter((_, i) => i !== index);
    set(newList);
  };

  // Update Single Field
  const updateField = (set, list, index, value) => {
    const newList = [...list];
    newList[index] = value;
    set(newList);
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Remove empty numbers
    const cleanBkash = bKashNumbers.filter((n) => n.trim() !== "");
    const cleanNagad = nagadNumbers.filter((n) => n.trim() !== "");

    if (cleanBkash.length === 0 || cleanNagad.length === 0) {
      Swal.fire("Error", "প্রতিটি তালিকায় কমপক্ষে ১টি নম্বর লাগবে!", "error");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/admin/payment-methods/update", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bKashNumbers: cleanBkash,
          nagadNumbers: cleanNagad,
        }),
      });

      const json = await res.json();

      if (json.ok) {
        Swal.fire("Success", "Payment numbers saved", "success");
      } else {
        Swal.fire("Error", json.error || "Something went wrong", "error");
      }
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 rounded-lg shadow-lg border ">
      <h2 className="text-3xl font-bold mb-6 text-center">Manage Payment Methods</h2>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* BKASH */}
        <div>
          <label className="block text-xl font-semibold mb-2">bKash Numbers</label>

          {bKashNumbers.map((num, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={num}
                onChange={(e) => updateField(setBkashNumbers, bKashNumbers, index, e.target.value)}
                className="flex-1 p-3 border rounded-md"
                placeholder={`bKash number ${index + 1}`}
              />

              <button
                type="button"
                className="bg-red-500 text-white px-3 rounded"
                onClick={() => removeField(setBkashNumbers, bKashNumbers, index)}
              >
                −
              </button>
            </div>
          ))}

          <button
            type="button"
            className="mt-2 bg-green-600 text-white px-4 py-2 rounded"
            onClick={() => addField(setBkashNumbers, bKashNumbers)}
          >
            + Add bKash
          </button>
        </div>

        {/* NAGAD */}
        <div>
          <label className="block text-xl font-semibold mb-2">Nagad Numbers</label>

          {nagadNumbers.map((num, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={num}
                onChange={(e) => updateField(setNagadNumbers, nagadNumbers, index, e.target.value)}
                className="flex-1 p-3 border rounded-md"
                placeholder={`Nagad number ${index + 1}`}
              />

              <button
                type="button"
                className="bg-red-500 text-white px-3 rounded"
                onClick={() => removeField(setNagadNumbers, nagadNumbers, index)}
              >
                −
              </button>
            </div>
          ))}

          <button
            type="button"
            className="mt-2 bg-green-600 text-white px-4 py-2 rounded"
            onClick={() => addField(setNagadNumbers, nagadNumbers)}
          >
            + Add Nagad
          </button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-md font-bold hover:bg-blue-700 transition"
        >
          {loading ? "Saving..." : "Save Payment Methods"}
        </button>
      </form>
    </div>
  );
}
