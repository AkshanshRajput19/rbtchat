import { useEffect, useState } from "react";

function detectPlatform() {
  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const isAndroid = /android/i.test(ua);
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  const isEdge = /edg\//i.test(ua);
  const isBrave = navigator.brave !== undefined;
  if (isIOS && isSafari) return "ios";
  if (isAndroid) return "android";
  if (isEdge) return "edge";
  if (isBrave) return "brave";
  return "chrome";
}

const PLATFORM_LABELS = {
  ios: "iOS Safari",
  android: "Android Chrome",
  chrome: "Chrome",
  brave: "Brave Browser",
  edge: "Microsoft Edge",
};

const STEPS = {
  ios: [
    { label: "Tap the Share button at the bottom of Safari" },
    { label: 'Scroll and tap "Add to Home Screen"' },
    { label: 'Tap "Add" in the top-right corner' },
  ],
  android: [
    { label: "Tap the menu (3 dots) in the top-right of Chrome" },
    { label: 'Tap "Add to Home screen" or "Install app"' },
    { label: 'Tap "Add" to confirm' },
  ],
  brave: [
    { label: 'Click the Brave menu (3 lines) at the top-right' },
    { label: 'Hover "More tools" then click "Install RBTChat..."' },
    { label: 'Click "Install" — app opens as a standalone window' },
  ],
  chrome: [
    { label: "Look for the install icon at the far right of the address bar" },
    { label: 'Click it and select "Install"' },
    { label: "RBTChat opens as a standalone app" },
  ],
  edge: [
    { label: "Click the menu (3 dots) in the top-right" },
    { label: 'Click "Apps" then "Install this site as an app"' },
    { label: 'Click "Install" to confirm' },
  ],
};


function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="19" r="1" fill="currentColor"/>
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function AddressBarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="10" rx="2"/><line x1="12" y1="11" x2="12" y2="19"/><polyline points="9 14 12 17 15 14"/>
    </svg>
  );
}

const STEP_ICONS = {
  ios:     [ShareIcon, HomeIcon, CheckIcon],
  android: [MenuIcon, HomeIcon, CheckIcon],
  brave:   [MenuIcon, MenuIcon, CheckIcon],
  chrome:  [AddressBarIcon, CheckIcon, CheckIcon],
  edge:    [MenuIcon, HomeIcon, CheckIcon],
};


export default function PWAInstallModal({ open, onClose, promptInstall }) {
  const [platform] = useState(detectPlatform);
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [showManualNotice, setShowManualNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    setShowManualNotice(false);
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const canNative = platform !== "ios";
  const steps = STEPS[platform] || STEPS.chrome;
  const icons = STEP_ICONS[platform] || STEP_ICONS.chrome;

  const handleInstall = async () => {
    setInstalling(true);
    setShowManualNotice(false);
    try {
      const result = await promptInstall?.();
      if (result?.outcome === "accepted") {
        setInstalled(true);
        setTimeout(onClose, 2000);
      } else {
        setShowManualNotice(true);
      }
    } catch (e) {
      console.error("Install failed:", e);
      setShowManualNotice(true);
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div className="pwa-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pwa-modal" role="dialog" aria-modal="true">

        <div className="pwa-modal-header">
          <div className="pwa-modal-app-icon" style={{ overflow: "hidden" }}>
            <img src="/logo.png" alt="RBTChat" style={{ width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover" }} />
          </div>
          <div className="pwa-modal-app-info">
            <h2>Install RBTChat</h2>
            <p>Get the app on your device for a faster, offline-ready experience.</p>
          </div>
          <button className="pwa-modal-close" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="pwa-modal-features">
          {["Instant load", "Works offline", "Push notifications", "Fullscreen"].map((f) => (
            <span key={f} className="pwa-feature-pill">{f}</span>
          ))}
        </div>

        {canNative && (
          <div className="pwa-modal-native">
            {installed ? (
              <div className="pwa-install-success">
                <div className="pwa-success-check"><CheckIcon /></div>
                <strong>Installed successfully!</strong>
                <span>RBTChat is now on your device</span>
              </div>
            ) : (
              <>
                <button className="pwa-modal-install-btn" onClick={handleInstall} disabled={installing}>
                  {installing ? (
                    <><span className="pwa-btn-spinner"/>Installing...</>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                      Install App - One Click
                    </>
                  )}
                </button>
                {showManualNotice && (
                  <div className="pwa-modal-notice">
                    <span>💡 Browser 1-click prompt blocked on this tab. Please use the quick {PLATFORM_LABELS[platform]} steps below:</span>
                  </div>
                )}
                <div className="pwa-modal-divider"><span>or follow manual steps</span></div>
              </>
            )}
          </div>
        )}

        <div className="pwa-modal-platform-label">
          <span>Steps for {PLATFORM_LABELS[platform]}</span>
        </div>

        <ol className="pwa-modal-steps">
          {steps.map((step, i) => {
            const Icon = icons[i];
            return (
              <li key={i} className="pwa-modal-step">
                <span className="pwa-step-num">{i + 1}</span>
                <span className="pwa-step-icon-wrap"><Icon /></span>
                <span className="pwa-step-text">{step.label}</span>
              </li>
            );
          })}
        </ol>

      </div>
    </div>
  );
}