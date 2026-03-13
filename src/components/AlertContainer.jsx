"use client";
import CustomAlert from "./CustomAlert";

export default function AlertContainer({ alerts, onRemove }) {
  return (
    <>
      {alerts.map((alert) => (
        <CustomAlert
          key={alert.id}
          message={alert.message}
          type={alert.type}
          duration={alert.duration}
          onClose={() => onRemove(alert.id)}
        />
      ))}
    </>
  );
}
