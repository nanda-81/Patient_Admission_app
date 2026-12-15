import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function DeleteDialog({ patient, deleting, onCancel, onConfirm }) {
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!patient) return;
    cancelBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && !deleting) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [patient, deleting, onCancel]);

  if (!patient) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) {
          onCancel();
        }
      }}
    >
      <div
        className="modal-card modal-card-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
      >
        <div className="modal-header">
          <h2 id="delete-dialog-title" className="modal-title">
            Delete {patient.name}?
          </h2>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close confirmation dialog"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <p>
            This permanently removes <strong>{patient.name}</strong> from {patient.ward} and cannot
            be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete Patient"}
          </button>
        </div>
      </div>
    </div>
  );
}
