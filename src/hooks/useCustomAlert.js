"use client";
import { useState, useCallback } from "react";

export function useCustomAlert() {
  const [alerts, setAlerts] = useState([]);

  const showAlert = useCallback((message, type = "success", duration = 2000) => {
    const id = Date.now();
    setAlerts((prev) => [...prev, { id, message, type, duration }]);
  }, []);

  const removeAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  }, []);

  return {
    alerts,
    showAlert,
    removeAlert,
    success: (msg, duration) => showAlert(msg, "success", duration),
    error: (msg, duration) => showAlert(msg, "error", duration),
    info: (msg, duration) => showAlert(msg, "info", duration),
  };
}
