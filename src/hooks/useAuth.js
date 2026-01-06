"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext } from "react";
import useSWR, { mutate } from "swr";

const AuthContext = createContext();

const fetcher = (url) => fetch(url).then((res) => res.json());

export function AuthProvider({ children }) {
  const router = useRouter();

  const { data, isLoading, mutate: refreshUser } = useSWR("/api/auth/me", fetcher, {
    refreshInterval: 30000, 
    revalidateOnFocus: true, 
    // ইউজার ডাটার জন্য dedupingInterval কম রাখা ভালো
    dedupingInterval: 2000,   
  });

  const user = data?.user || null;
  const loading = isLoading;

  // Logout function
  const logout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (res.ok) {
        // ১. SWR গ্লোবাল ক্যাশ পুরোপুরি ক্লিয়ার করা
        await mutate("/api/auth/me", null, false);
        
        // ২. লোকাল স্টেট আপডেট
        refreshUser(null, false);

        // ৩. হার্ড রিফ্রেশ দিয়ে হোম পেজে পাঠানো (যাতে কোনো ক্যাশ না থাকে)
        window.location.href = "/";
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        logout,
        refreshUser, 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}