"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import { FiPlus, FiEdit, FiTrash2, FiSave, FiX } from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import axios from "axios"; // For external ImgBB upload

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  timer: 2500,
  showConfirmButton: false,
});

// API Functions
const fetchPackages = async () => {
    const response = await api.get("/admin/package/list");
    return response.data.packages.map((p) => ({
        ...p,
        id: p._id,
    }));
};

const savePackageApi = async (data) => {
    const endpoint = data.id
      ? "/admin/package/update"
      : "/admin/package/addpackage";
    const response = await api.post(endpoint, data);
    return response.data;
};

const deletePackageApi = async (id) => {
    const response = await api.post("/admin/package/delete", { id });
    return response.data;
};

export default function AdminManagePackages() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    id: null,
    name: "",
    amount: "",
    dailyIncome: "",
    validDays: "",
    returnRate: "",
    image: "",
  });

  // Derived State
  const d = parseFloat(form.dailyIncome) || 0;
  const v = parseFloat(form.validDays) || 0;
  const derivedTotalIncome = d * v;

  const queryClient = useQueryClient();

  // Load Packages
  const { data: packages = [] } = useQuery({
      queryKey: ["adminPackages"],
      queryFn: fetchPackages
  });

  // Save Mutation
  const saveMutation = useMutation({
      mutationFn: savePackageApi,
      onSuccess: (data) => {
          if (data.ok) {
            Toast.fire({ icon: "success", title: "Saved!" });
            setOpen(false);
            queryClient.invalidateQueries(["adminPackages"]);
          } else {
             Toast.fire({ icon: "error", title: data.error || "Failed to save" });
          }
      },
      onError: (error) => {
           Toast.fire({ icon: "error", title: error.response?.data?.error || "Error saving" });
      }
  });

  // Delete Mutation
  const deleteMutation = useMutation({
      mutationFn: deletePackageApi,
      onSuccess: (data) => {
           if (data.ok) {
              Toast.fire({ icon: "success", title: "Deleted!" });
              queryClient.invalidateQueries(["adminPackages"]);
            }
      },
       onError: (error) => {
           Toast.fire({ icon: "error", title: "Error deleting" });
      }
  });


  // ===============================
  // 🔥 ImgBB Upload Function (GLOBAL)
  // ===============================
  const uploadImageToImgBB = async (file) => {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_KEY;

    const formData = new FormData();
    formData.append("image", file);

    try {
      // Use raw axios for external call to avoid base URL issues if configured globally
      const res = await axios.post(`https://api.imgbb.com/1/upload?key=${apiKey}`, formData);

      const data = res.data;

      if (data.success) {
        return data.data.url;
      } else {
        Toast.fire({ icon: "error", title: "Image upload failed!" });
        return "";
      }
    } catch (err) {
      console.error(err);
      Toast.fire({ icon: "error", title: "Error uploading image." });
      return "";
    }
  };

  // ===============================
  // ➕ Open Modal
  // ===============================
  const openModal = (pkg = null) => {
    if (pkg) {
      setForm({
        id: pkg.id,
        name: pkg.name,
        amount: pkg.amount,
        dailyIncome: pkg.dailyIncome,
        validDays: pkg.validDays,
        returnRate: pkg.returnRate,
        image: pkg.image,
      });
    } else {
      setForm({
        id: null,
        name: "",
        amount: "",
        dailyIncome: "",
        validDays: "",
        returnRate: "",
        image: "",
      });
    }
    setOpen(true);
  };

  // ===============================
  // 🔢 Auto Calculate Total Income
  // ===============================


  // ===============================
  // 💾 Save Package
  // ===============================
  const savePackage = () => {
    if (!form.name)
      return Toast.fire({ icon: "warning", title: "Name required" });

    if (!form.name)
      return Toast.fire({ icon: "warning", title: "Name required" });

    // Include derivedTotalIncome in the payload
    saveMutation.mutate({ ...form, totalIncome: derivedTotalIncome });
  };

  // ===============================
  // 🗑️ Delete Package
  // ===============================
  const deletePackage = (id) => {
    Swal.fire({
      title: "Delete?",
      showCancelButton: true,
      confirmButtonColor: "#d33",
    }).then((r) => {
      if (r.isConfirmed) {
        deleteMutation.mutate(id);
      }
    });
  };

  return (
    <div className="p-6 text-white">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Manage Packages</h1>
        <button
          onClick={() => openModal()}
          className="bg-green-600 px-4 py-2 rounded flex items-center gap-2"
        >
          <FiPlus /> Add New
        </button>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {packages.map((p) => (
          <div key={p.id} className="bg-slate-800  p-4 rounded shadow">
           <div className="flex justify-between items-center gap-4">
             <div>
                <h2 className="text-lg font-bold">{p.name}</h2>
            <p>Amount: ৳{p.amount}</p>
            <p>Daily Income: ৳{p.dailyIncome}</p>
            <p>Valid Days: {p.validDays}</p>
            <p>Return Rate: {p.returnRate}%</p>
            <p>Total: ৳{p.totalIncome}</p>
            </div>

            <div>
                {p.image && (
              <Image
                src={p.image}
                width={128}
                height={128}
                className="mt-2 rounded border"
                alt=""
              />
            )}
            </div>
           </div>

            <div className="flex gap-2 mt-3">
              <button
                onClick={() => openModal(p)}
                className="bg-yellow-500 px-3 py-1 rounded flex items-center gap-1"
              >
                <FiEdit /> Edit
              </button>
              <button
                onClick={() => deletePackage(p.id)}
                className="bg-red-600 px-3 py-1 rounded flex items-center gap-1"
              >
                <FiTrash2 /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/70  flex justify-center items-center">
          <div className="bg-slate-900 p-6 w-full max-w-md rounded relative">
            {/* Close */}
            <button
              className="absolute top-3 right-3 text-gray-300"
              onClick={() => setOpen(false)}
            >
              <FiX size={22} />
            </button>

            <h2 className="text-xl mb-4 font-bold">
              {form.id ? "Edit Package" : "Add Package"}
            </h2>

            {/* Form */}
            <div className="space-y-3">
              {["name", "amount", "dailyIncome", "validDays", "returnRate"].map((field) => (
                <input
                  key={field}
                  placeholder={field}
                  className="w-full p-2 bg-slate-800 rounded"
                  value={form[field]}
                  onChange={(e) =>
                    setForm({ ...form, [field]: e.target.value })
                  }
                />
              ))}

              {/* Total Income */}
              {/* Total Income */}
              <input
                disabled
                value={derivedTotalIncome}
                className="w-full p-2 bg-slate-700 rounded opacity-70"
              />

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300">
                  Package Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;

                    Toast.fire({
                      icon: "info",
                      title: "Uploading image...",
                    });

                    const uploadedURL = await uploadImageToImgBB(file);

                    if (uploadedURL) {
                      setForm((prev) => ({
                        ...prev,
                        image: uploadedURL,
                      }));
                      Toast.fire({
                        icon: "success",
                        title: "Image uploaded!",
                      });
                    }
                  }}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                />

                {form.image && (
                  <Image
                    src={form.image}
                    alt="Preview"
                    width={128}
                    height={128}
                    className="mt-3 rounded-lg border border-slate-600"
                  />
                )}
              </div>

              <button
                onClick={savePackage}
                disabled={saveMutation.isPending}
                className="w-full bg-purple-600 py-2 rounded flex items-center justify-center gap-2 disabled:opacity-75"
              >
                {saveMutation.isPending ? "Saving..." : <><FiSave /> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
