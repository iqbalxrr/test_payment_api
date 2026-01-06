"use client";

import { createContext, useContext } from "react";
import useSWR, { mutate } from "swr";

const AuthContext = createContext();

const fetcher = (url) => fetch(url).then((res) => res.json());

export function AuthProvider({ children }) {
  // SWR handles fetching, caching and auto-refreshing
  const { data, isLoading, mutate: refreshUser } = useSWR("/api/auth/me", fetcher, {
    refreshInterval: 30000, 
    revalidateOnFocus: true, 
    dedupingInterval: 60000,   
  });

  const user = data?.user || null;
  const loading = isLoading;

  // Logout function
  const logout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error(err);
    } finally {
      // SWR ক্যাশ ক্লিয়ার করে ইউজারকে নাল করে দেওয়া
      refreshUser(null, false);
      window.location.href = "/signin";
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