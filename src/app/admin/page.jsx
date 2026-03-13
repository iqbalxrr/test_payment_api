"use client";
import React, { useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";

const adminLogin = async (data) => {
    const response = await api.post("/admin/auth/login", data);
    return response.data;
};

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const mutation = useMutation({
      mutationFn: adminLogin,
      onSuccess: () => {
          window.location.href = "/admin/dashboard"; // login success
      },
      onError: (error) => {
          const errorMessage = error.response?.data?.error || "Login failed";
          setMsg(errorMessage);
      }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setMsg("");
    mutation.mutate({ username, password });
  };

  return (
    <div
      className="min-h-screen  flex items-center justify-center bg-cover bg-center p-4"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=80&w=1974&auto=format&fit=crop')",
      }}
    >
      <div className="w-full max-w-md mx-auto bg-black/30 backdrop-blur-md rounded-2xl shadow-lg p-8 space-y-8">

        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">Admin Login</h1>
        </div>

        {msg && <p className="text-red-400 text-center">{msg}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <input
            type="text"
            placeholder="Username"
            value={username}
            className="w-full bg-white/20 text-white px-4 py-3 rounded-md border border-white/30"
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            className="w-full bg-white/20 text-white px-4 py-3 rounded-md border border-white/30"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-green-500/80 hover:bg-green-600 text-white font-bold py-3 rounded-md flex justify-center items-center"
          >
            {mutation.isPending ? "লোড হচ্ছে..." : <FiArrowRight size={24} />}
          </button>
        </form>

        <div className="text-center">
          <Link href="/admin/register" className="text-white underline">
            Admin Register
          </Link>
        </div>

      </div>
    </div>
  );
}
