import React, { useState, useEffect } from "react";
import { useAppBranding } from "../utils/branding";
import usePWAInstall from "../hooks/usePWAInstall";
import { useToast } from "../context/ToastContext";
import "./FloatingPWAInstallBanner.css";

export default function FloatingPWAInstallBanner({ onOpenCustomModal }) {
  const branding = useAppBranding();
  const { promptInstall, deferredPrompt } = usePWAInstall();
  const toast = useToast();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("rbtchat_pwa_dismissed") === "true";
    } catch {
      return false;
    }
  });
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handleInstalled = () => setInstalled(true);
    window.addEventListener("appinstalled", handleInstalled);
    return () => window.removeEventListener("appinstalled", handleInstalled);
  }, []);

  if (dismissed || installed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("rbtchat_pwa_dismissed", "true");
    } catch {}
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      const choice = await promptInstall();
      if (choice?.outcome === "accepted") {
        setInstalled(true);
        toast.success("App installed successfully!", "Installation Complete");
      }
    } else if (typeof onOpenCustomModal === "function") {
      onOpenCustomModal();
    } else {
      // Fallback: trigger install or show notification
      toast.info(
        `To install ${branding.appName || "RBTChat"} App, tap your browser menu (⋮ or Share) and select "Install App" or "Add to Home Screen".`,
        "Install App"
      );
    }
  };

  const appTitle = branding.appName || "RealBell";

  return (
    <div className="floating-pwa-banner" role="dialog" aria-label="Install App">
      <div className="floating-pwa-header">
        <div className="floating-pwa-logo">
          <img
            src={branding.logoUrl || "/logo.png"}
            alt={appTitle}
            onError={(e) => {
              e.currentTarget.src = "/logo.png";
            }}
          />
        </div>

        <div className="floating-pwa-content">
          <h4 className="floating-pwa-title">Install {appTitle} App</h4>
          <p className="floating-pwa-desc">
            Download our app to your home screen for quick &amp; fast access.
          </p>
        </div>

        <button
          type="button"
          className="floating-pwa-close"
          onClick={handleDismiss}
          aria-label="Close"
          title="Dismiss"
        >
          ✕
        </button>
      </div>

      <button
        type="button"
        className="floating-pwa-btn"
        onClick={handleInstallClick}
      >
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Install App Automatically</span>
      </button>
    </div>
  );
}
