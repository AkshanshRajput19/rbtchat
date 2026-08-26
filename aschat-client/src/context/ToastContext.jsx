import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";
import "./Toast.css";

const ToastContext = createContext(null);

let globalToastHandler = null;

/**
 * Global helper to trigger toasts outside React components if needed
 */
export const toast = {
  success: (message, title = "Success", duration = 4000) => {
    if (globalToastHandler) globalToastHandler.addToast({ type: "success", title, message, duration });
  },
  error: (message, title = "Error", duration = 5000) => {
    if (globalToastHandler) globalToastHandler.addToast({ type: "error", title, message, duration });
  },
  warning: (message, title = "Warning", duration = 4500) => {
    if (globalToastHandler) globalToastHandler.addToast({ type: "warning", title, message, duration });
  },
  info: (message, title = "Info", duration = 4000) => {
    if (globalToastHandler) globalToastHandler.addToast({ type: "info", title, message, duration });
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmModal, setConfirmModal] = useState(null);
  const confirmResolveRef = useRef(null);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(({ type = "info", title, message, duration = 4500 }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7);
    const newToast = { id, type, title, message, duration, createdAt: Date.now() };

    setToasts((prev) => [...prev.slice(-4), newToast]); // keep max 5 active toasts

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
    return id;
  }, [removeToast]);

  useEffect(() => {
    globalToastHandler = { addToast };
    return () => {
      globalToastHandler = null;
    };
  }, [addToast]);

  const confirm = useCallback(({ title = "Confirmation", message, confirmText = "Confirm", cancelText = "Cancel", isDanger = false }) => {
    return new Promise((resolve) => {
      confirmResolveRef.current = resolve;
      setConfirmModal({
        title,
        message,
        confirmText,
        cancelText,
        isDanger,
      });
    });
  }, []);

  const handleConfirmClose = (result) => {
    if (confirmResolveRef.current) {
      confirmResolveRef.current(result);
      confirmResolveRef.current = null;
    }
    setConfirmModal(null);
  };

  const toastMethods = {
    success: (message, title = "Success", duration) => addToast({ type: "success", title, message, duration }),
    error: (message, title = "Error", duration) => addToast({ type: "error", title, message, duration }),
    warning: (message, title = "Warning", duration) => addToast({ type: "warning", title, message, duration }),
    info: (message, title = "Info", duration) => addToast({ type: "info", title, message, duration }),
    removeToast,
    confirm,
  };

  return (
    <ToastContext.Provider value={toastMethods}>
      {children}

      {/* Toast Notification Container */}
      <div className="rbt-toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`rbt-toast rbt-toast--${t.type}`} role="alert">
            <div className="rbt-toast__icon">
              {t.type === "success" && (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              {t.type === "error" && (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              )}
              {t.type === "warning" && (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              )}
              {t.type === "info" && (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              )}
            </div>

            <div className="rbt-toast__body">
              {t.title && <h4 className="rbt-toast__title">{t.title}</h4>}
              <p className="rbt-toast__message">{t.message}</p>
            </div>

            <button
              type="button"
              className="rbt-toast__close"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
            >
              ✕
            </button>

            {t.duration > 0 && (
              <div
                className="rbt-toast__progress"
                style={{ animationDuration: `${t.duration}ms` }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Modern In-App Confirmation Modal */}
      {confirmModal && (
        <div className="rbt-confirm-backdrop" onClick={() => handleConfirmClose(false)}>
          <div className="rbt-confirm-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className={`rbt-confirm-icon-badge ${confirmModal.isDanger ? "is-danger" : "is-primary"}`}>
              {confirmModal.isDanger ? (
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              )}
            </div>

            <h3 className="rbt-confirm-title">{confirmModal.title}</h3>
            <p className="rbt-confirm-message">{confirmModal.message}</p>

            <div className="rbt-confirm-actions">
              <button
                type="button"
                className="rbt-confirm-btn rbt-confirm-btn--cancel"
                onClick={() => handleConfirmClose(false)}
              >
                {confirmModal.cancelText}
              </button>
              <button
                type="button"
                className={`rbt-confirm-btn ${confirmModal.isDanger ? "rbt-confirm-btn--danger" : "rbt-confirm-btn--primary"}`}
                onClick={() => handleConfirmClose(true)}
                autoFocus
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return toast;
  }
  return context;
}
