// "use client";

// import { createContext, useContext } from "react";
// import useSWR, { mutate } from "swr";

// const AuthContext = createContext();

// const fetcher = (url) => fetch(url).then((res) => res.json());

// export function AuthProvider({ children }) {


//   const { data, isLoading, mutate: refreshUser } = useSWR("/api/auth/me", fetcher, {
//     refreshInterval: 30000, 
//     revalidateOnFocus: true, 
//     // ইউজার ডাটার জন্য dedupingInterval কম রাখা ভালো
//     dedupingInterval: 2000,   
//   });

//   const user = data?.user || null;
//   const loading = isLoading;

//   // Logout function
//   const logout = async () => {
//     try {
//       const res = await fetch("/api/auth/logout", {
//         method: "POST",
//         credentials: "include",
//       });

//       if (res.ok) {

//         await mutate("/api/auth/me", null, false);
//         refreshUser(null, false);
//         window.location.href = "/";
//       }
//     } catch (err) {
//       console.error("Logout failed:", err);
//     }
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         loading,
//         logout,
//         refreshUser, 
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   return useContext(AuthContext);





 "use client";

import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user info from server on mount
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  // 🟢 UI Refresh function
  const refreshUser = async () => {
    const res = await fetch("/api/auth/me", {
      credentials: "include",
    });
    const data = await res.json();
    if (data.ok) setUser(data.user);
  };

  // Logout
  const logout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error(err);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        logout,
        refreshUser, // 🔥 Added refreshUser here
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook
export function useAuth() {
  return useContext(AuthContext);
}