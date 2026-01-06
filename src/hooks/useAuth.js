"use client";

import { createContext, useContext } from "react";
import useSWR, { mutate } from "swr";

const AuthContext = createContext();

const fetcher = (url) => fetch(url).then((res) => res.json());

export function AuthProvider({ children }) {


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

        await mutate("/api/auth/me", null, false);
        refreshUser(null, false);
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