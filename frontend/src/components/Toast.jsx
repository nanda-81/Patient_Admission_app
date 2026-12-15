import { useEffect } from "react";
import { X } from "lucide-react";

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      className={`toast ${toast.type === "error" ? "toast-error" : "toast-success"}`}
      role={toast.type === "error" ? "alert" : "status"}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        className="icon-close-btn"
        onClick={onDismiss}
        aria-label="Dismiss message"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
