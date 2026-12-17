import { useEffect, useRef } from "react";
import "./ConfirmDialog.css";

// Accessible confirmation built on the native <dialog> element (focus trap + Escape).
export default function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", tone = "danger", busy = false, onConfirm, onCancel }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            className="confirm-dialog"
            aria-labelledby="confirm-dialog-title"
            onCancel={(e) => { e.preventDefault(); if (!busy) onCancel(); }}
            onClick={(e) => { if (e.target === ref.current && !busy) onCancel(); }}
        >
            <div className="confirm-dialog-body">
                <h2 id="confirm-dialog-title">{title}</h2>
                {message && <p>{message}</p>}
                <div className="confirm-dialog-actions">
                    <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
                    <button type="button" className={`btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`} onClick={onConfirm} disabled={busy}>
                        {busy ? "Working…" : confirmLabel}
                    </button>
                </div>
            </div>
        </dialog>
    );
}
