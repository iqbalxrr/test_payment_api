"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { FiCheck, FiX, FiRefreshCcw } from "react-icons/fi";

const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🚀 Fetch Deposits
  const loadDeposits = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/deposit");
      const data = await res.json();
      

      if (data.ok) {
        setDeposits(data.deposits);
      } else {
        Toast.fire({
          icon: "error",
          title: data.error || "Failed to load deposits",
        });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "Failed to load deposits" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeposits();
  }, []);

  // ✅ Approve Deposit
  const approveDeposit = async (id) => {
    try {
      const res = await fetch("/api/admin/deposit/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ depositId: id }),
      });

      const data = await res.json();

      if (data.ok) {
        Toast.fire({ icon: "success", title: "Deposit Approved" });
        loadDeposits();
      } else {
        Toast.fire({ icon: "error", title: data.error || "Failed" });
      }
    } catch (err) {
      Toast.fire({ icon: "error", title: "Server Error" });
    }
  };

  // ❌ Reject Deposit
  const rejectDeposit = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This deposit will be marked as rejected!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0f0",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, Reject",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await fetch("/api/admin/deposit/reject", {
          method: "POST",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ depositId: id }),
        });

        const data = await res.json();

        if (data.ok) {
          Toast.fire({ icon: "success", title: "Deposit Rejected" });
          loadDeposits();
        } else {
          Toast.fire({ icon: "error", title: data.error || "Failed" });
        }
      } catch (err) {
        Toast.fire({ icon: "error", title: "Server Error" });
      }
    });
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Deposit Requests</h1>

      {/* Reload Button */}
      <button
        onClick={loadDeposits}
        className="flex items-center gap-2 mb-4 bg-blue-600 text-white px-4 py-2 rounded-lg active:scale-95"
      >
        <FiRefreshCcw /> Reload
      </button>

      {loading ? (
        <p>Loading...</p>
      ) : deposits.length === 0 ? (
        <p>No deposit requests found.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {deposits.map((d) => (
            <div
              key={d._id}
              className="border p-4 rounded-lg shadow-md bg-white"
            >
              <div className="flex justify-between">
                <div>
                  <p>
                    <b>Phone:</b> {d.phone}
                  </p>
                  <p>
                    <b>Amount:</b> {d.amount} ৳
                  </p>
                  <p>
                    <b>TRX:</b> {d.trxId}
                  </p>
                  <p>
                    <b>Method:</b> {d.method}
                  </p>

                  <p
                    className={`font-semibold mt-1 ${
                      d.status === "approved"
                        ? "text-green-600"
                        : d.status === "rejected"
                        ? "text-red-600"
                        : "text-orange-600"
                    }`}
                  >
                    Status: {d.status.toUpperCase()}
                  </p>

                  <p className="text-sm text-gray-500">
                    {new Date(d.createdAt).toLocaleString()}
                  </p>
                </div>

                {/* Buttons */}
                {d.status === "pending" && (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => approveDeposit(d._id)}
                      className="bg-green-600 text-white px-3 py-2 rounded-lg flex items-center gap-1 active:scale-95"
                    >
                      <FiCheck /> Approve
                    </button>

                    <button
                      onClick={() => rejectDeposit(d._id)}
                      className="bg-red-600 text-white px-3 py-2 rounded-lg flex items-center gap-1 active:scale-95"
                    >
                      <FiX /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
