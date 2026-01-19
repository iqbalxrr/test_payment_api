"use client";

import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchMe, logout as performLogout } from "../lib/features/authSlice";

// Simplified hook that connects to Redux
export function useAuth() {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {

    if (!user && loading) { // Simple check to avoid infinite loops if loading is managed correctly
        dispatch(fetchMe());
    }
  }, [dispatch, user, loading]);


  const logout = async () => {
    await dispatch(performLogout());
    // Redirect is handled in the component or via router if needed, 
    // but the previous implementation did window.location.href match that if needed:
    window.location.href = "/";
  };

  const refreshUser = () => {
      dispatch(fetchMe());
  };

  return {
    user,
    loading,
    logout,
    refreshUser,
    error
  };
}

// Deprecated AuthProvider - kept empty/pass-through just in case some other files import it, 
// though we removed it from layout.
export function AuthProvider({ children }) {
    return <>{children}</>;
}