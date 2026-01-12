"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

// API Functions
const fetchPaymentMethods = async () => {
    const response = await api.get("/admin/payment-methods");
    return response.data.data;
};

const updatePaymentMethodsApi = async (data) => {
    const response = await api.post("/admin/payment-methods/update", data);
    return response.data;
};


export default function PaymentMethodsPage() {
  const [bKashNumbers, setBkashNumbers] = useState([""]);
  const [nagadNumbers, setNagadNumbers] = useState([""]);
  
  const queryClient = useQueryClient();

  // Load Existing Numbers
  const { data } = useQuery({
      queryKey: ["paymentMethods"],
      queryFn: fetchPaymentMethods
  });

  useEffect(() => {
    if (data) {
        setBkashNumbers((data.bKash && data.bKash.length > 0) ? data.bKash : [""]);
        setNagadNumbers((data.nagad && data.nagad.length > 0) ? data.nagad : [""]);
    }
  }, [data]);


  // Mutation
  const mutation = useMutation({
      mutationFn: updatePaymentMethodsApi,
      onSuccess: (data) => {
          if (data.ok) {
            Swal.fire("Success", "Payment numbers saved", "success");
            queryClient.invalidateQueries(["paymentMethods"]);
          } else {
            Swal.fire("Error", data.error || "Something went wrong", "error");
          }
      },
      onError: (error) => {
          Swal.fire("Error", error.message, "error");
      }
  });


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
  const handleSubmit = (e) => {
    e.preventDefault();

    // Remove empty numbers
    const cleanBkash = bKashNumbers.filter((n) => n.trim() !== "");
    const cleanNagad = nagadNumbers.filter((n) => n.trim() !== "");

    if (cleanBkash.length === 0 || cleanNagad.length === 0) {
      Swal.fire("Error", "প্রতিটি তালিকায় কমপক্ষে ১টি নম্বর লাগবে!", "error");
      return;
    }

    mutation.mutate({
        bKashNumbers: cleanBkash,
        nagadNumbers: cleanNagad,
    });
  };

  const loading = mutation.isPending;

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
