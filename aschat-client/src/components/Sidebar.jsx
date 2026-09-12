import { useEffect, useState } from "react";
import { isSettingsLikePage } from "./settingsSections";
import { useRole } from "../context/RoleContext";
import { useAppBranding } from "../utils/branding";
import { getUnreadNotificationsCount, NOTIFICATIONS_CHANGED_EVENT } from "../utils/notificationStore";
import "./DashboardLayout.css";

// ─── SVG Icons ────────────────────────────────────────────────────────────────

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </svg>
  );
}

function HomeDashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5Z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}

function SubscriptionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function AllSubscriptionsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 6h14M5 12h14M5 18h10" />
    </svg>
  );
}

function PendingRequestsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 8v4l2 2M4 12a8 8 0 1 1 8 8" />
    </svg>
  );
}

function PlansIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16v4H4zM4 13h16v4H4z" />
    </svg>
  );
}

function AddPlanIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function PwaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 18V6h14v12H5zM9 8h6M9 12h6" />
    </svg>
  );
}

function PaymentHistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h10M4 17h16M20 4v16" />
    </svg>
  );
}

function SettingIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 8.6 15a1.65 1.65 0 0 0-1.82-.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 15 8.6a1.65 1.65 0 0 0 1.82.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9z" />
    </svg>
  );
}

function TicketIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9V7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2a2.5 2.5 0 0 0 0 5v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2a2.5 2.5 0 0 0 0-5Z" />
      <path d="M14 6.5v11" />
    </svg>
  );
}

function ToolsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.7 5.3a1 1 0 0 1 1.4 0l2.6 2.6a1 1 0 0 1 0 1.4l-2.6 2.6-1.4-1.4 1.2-1.2-3.3-3.3-1.2 1.2-1.4-1.4 2.6-2.6a1 1 0 0 1 1.4 0z" />
      <path d="M11.1 8.9l3.3 3.3-7.8 7.8a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 0 1 0-1.4l7.8-7.8z" />
    </svg>
  );
}

function FrontEndIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function CustomDomainIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12a8 8 0 0 1 16 0 8 8 0 0 1-16 0z" />
      <path d="M2 12h20M12 2a16 16 0 0 1 0 20M12 2a16 16 0 0 0 0 20" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 11.4a8.4 8.4 0 0 1-9 8.4 10 10 0 0 1-3.8-.8L3 21l1.7-4.6A8.4 8.4 0 1 1 21 11.4Z" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function AiIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.5 3.5L17 8l-3.5 1.5L12 13l-1.5-3.5L7 8l3.5-1.5L12 3z" />
      <path d="M5 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" />
      <path d="M19 15l.8 1.8L22 18l-2.2 1.2L19 21l-.8-1.8L16 18l2.2-1.2L19 15z" />
    </svg>
  );
}

function VideoTutorialIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
    </svg>
  );
}

function EventsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
    </svg>
  );
}

function NewsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
      <path d="M18 14h-8M18 10h-8M18 6h-8M18 18h-8" />
    </svg>
  );
}

function LiveSessionsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 10l5-3v10l-5-3v-4z" />
      <rect x="2" y="6" width="13" height="12" rx="2" />
      <circle cx="6" cy="10" r="1" fill="currentColor" />
    </svg>
  );
}

function ApprovalHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 12l2 2 4-4" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  );
}

function ReferIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M19 8v6m3-3h-6" />
    </svg>
  );
}

function NotificationHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function AiConfigIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function BusinessBoosterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  );
}

function PlatformAnalyticsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  );
}

function SecurityAuditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

// ─── Subscription sub-pages ────────────────────────────────────────────────────
const subscriptionPages = [
  "subscription",
  "allSubscriptions",
  "pendingRequests",
  "plans",
  "addPlan",
  "pwaSettings",
  "paymentHistory",
  "customDomain",
];

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({ activePage, isOpen, onNavigate, onClose }) {
  const { isAdmin, isManager, userRole } = useRole();
  const canSeeAdminNav = isAdmin || isManager;

  const navigate = (page) => {
    onNavigate(page);
  };
  const isSettingsPage = isSettingsLikePage(activePage);

  const [showSubscriptionMenu, setShowSubscriptionMenu] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(getUnreadNotificationsCount);

  useEffect(() => {
    const handleUpdate = () => {
      setUnreadNotifs(getUnreadNotificationsCount());
    };
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!subscriptionPages.includes(activePage)) {
      setShowSubscriptionMenu(false);
    }
  }, [activePage]);

  const handleSubscriptionToggle = () => {
    if (showSubscriptionMenu) {
      setShowSubscriptionMenu(false);
      return;
    }
    setShowSubscriptionMenu(true);
    navigate("subscription");
  };

  const branding = useAppBranding();

  // Role label shown under brand
  const roleLabel = {
    admin: "Administrator",
    manager: "Manager",
    user: "Member",
    viewer: "Viewer",
  }[userRole] ?? "Member";

  return (
    <>
      <button
        className={`sidebar-backdrop ${isOpen ? "visible" : ""}`}
        aria-label="Close navigation"
        onClick={onClose}
      />

      <aside className={`dashboard-sidebar ${isOpen ? "open" : ""}`}>
        <div className="dashboard-brand">
          <div className="dashboard-brand-mark">
            <img src={branding.logoUrl || "/logo.png"} alt={branding.appName || "RBTChat"} style={{ width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover" }} />
          </div>
          <div>
            <strong>{branding.appName || "RBTChat"}</strong>
            <span>{roleLabel}</span>
          </div>
        </div>

        <nav className="dashboard-navigation" aria-label="Main navigation">
          {/* ── Home button (just above Admin Dashboard) ── */}
          <button
            className={activePage === "home" ? "active" : ""}
            onClick={() => navigate("home")}
          >
            <HomeDashboardIcon />
            <span>Home</span>
          </button>

          {/* ── Admin-only section ────────────────────────── */}
          {canSeeAdminNav && (
            <>
              <p className="navigation-label">ADMIN</p>

              <button
                className={activePage === "dashboard" ? "active" : ""}
                onClick={() => navigate("dashboard")}
              >
                <DashboardIcon />
                <span>Admin Dashboard</span>
              </button>

              <button
                className={activePage === "approval-hub" ? "active" : ""}
                onClick={() => navigate("approval-hub")}
              >
                <ApprovalHubIcon />
                <span>Approval Hub</span>
              </button>

              <div className="sidebar-section">
                <button
                  className={activePage === "subscription" ? "active" : ""}
                  onClick={handleSubscriptionToggle}
                >
                  <SubscriptionIcon />
                  <span>Subscription Management</span>
                </button>
                {showSubscriptionMenu && (
                  <div className="sidebar-submenu">
                    <button
                      className={activePage === "allSubscriptions" ? "active" : ""}
                      onClick={() => navigate("allSubscriptions")}
                    >
                      <AllSubscriptionsIcon />
                      <span>All Subscriptions</span>
                    </button>
                    <button
                      className={activePage === "pendingRequests" ? "active" : ""}
                      onClick={() => navigate("pendingRequests")}
                    >
                      <PendingRequestsIcon />
                      <span>Pending Requests</span>
                    </button>
                    <button
                      className={activePage === "plans" ? "active" : ""}
                      onClick={() => navigate("plans")}
                    >
                      <PlansIcon />
                      <span>Plans / Packages</span>
                    </button>
                    <button
                      className={activePage === "addPlan" ? "active" : ""}
                      onClick={() => navigate("addPlan")}
                    >
                      <AddPlanIcon />
                      <span>Add Plan</span>
                    </button>
                    <button
                      className={activePage === "pwaSettings" ? "active" : ""}
                      onClick={() => navigate("pwaSettings")}
                    >
                      <PwaIcon />
                      <span>PWA Settings</span>
                    </button>
                    <button
                      className={activePage === "paymentHistory" ? "active" : ""}
                      onClick={() => navigate("paymentHistory")}
                    >
                      <PaymentHistoryIcon />
                      <span>Payment History</span>
                    </button>
                    <button
                      className={activePage === "customDomain" ? "active" : ""}
                      onClick={() => navigate("customDomain")}
                    >
                      <CustomDomainIcon />
                      <span>Custom Domain</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                className={activePage === "users" ? "active" : ""}
                onClick={() => navigate("users")}
              >
                <UsersIcon />
                <span>Users</span>
              </button>

              <button
                className={activePage === "tools" ? "active" : ""}
                onClick={() => navigate("tools")}
              >
                <ToolsIcon />
                <span>Tools</span>
              </button>

              <button
                className={activePage === "frontend" ? "active" : ""}
                onClick={() => navigate("frontend")}
              >
                <FrontEndIcon />
                <span>FrontEnd</span>
              </button>

              <button
                className={activePage === "ai-config" ? "active" : ""}
                onClick={() => navigate("ai-config")}
              >
                <AiConfigIcon />
                <span>AI Configuration</span>
              </button>
            </>
          )}

          {/* ── Features — visible to all ──────────────────── */}
          <p className="navigation-label">FEATURES</p>

          <button
            className={activePage === "chats" ? "active" : ""}
            onClick={() => navigate("chats")}
          >
            <ChatIcon />
            <span>Chats</span>
          </button>

          <button
            className={activePage === "ai" ? "active" : ""}
            onClick={() => navigate("ai")}
          >
            <AiIcon />
            <span>AI</span>
          </button>

          <button
            className={activePage === "videos" ? "active" : ""}
            onClick={() => navigate("videos")}
          >
            <VideoTutorialIcon />
            <span>Knowledgeable Videos</span>
          </button>

          <button
            className={activePage === "events" ? "active" : ""}
            onClick={() => navigate("events")}
          >
            <EventsIcon />
            <span>Events &amp; Workshops</span>
          </button>

          <button
            className={activePage === "news" ? "active" : ""}
            onClick={() => navigate("news")}
          >
            <NewsIcon />
            <span>Industry News</span>
          </button>

          <button
            className={activePage === "live-sessions" ? "active" : ""}
            onClick={() => navigate("live-sessions")}
          >
            <LiveSessionsIcon />
            <span>Live Sessions &amp; Queue</span>
          </button>

          <button
            className={activePage === "wallet" ? "active" : ""}
            onClick={() => navigate("wallet")}
          >
            <WalletIcon />
            <span>Wallet</span>
          </button>

          <button
            className={activePage === "refer" ? "active" : ""}
            onClick={() => navigate("refer")}
          >
            <ReferIcon />
            <span>Refer</span>
          </button>

          <button
            className={activePage === "notifications-hub" || activePage === "notification-hub" ? "active" : ""}
            onClick={() => navigate("notifications-hub")}
          >
            <NotificationHubIcon />
            <span>Notification Hub</span>
            {unreadNotifs > 0 && (
              <span
                style={{
                  marginLeft: "auto",
                  background: "#ef4444",
                  color: "#ffffff",
                  padding: "2px 8px",
                  borderRadius: "999px",
                  fontSize: "11px",
                  fontWeight: "800",
                  boxShadow: "0 2px 8px rgba(239, 68, 68, 0.5)",
                }}
              >
                {unreadNotifs}
              </span>
            )}
          </button>

          <button
            className={activePage === "business-booster" ? "active" : ""}
            onClick={() => navigate("business-booster")}
          >
            <BusinessBoosterIcon />
            <span>Business Booster Kit</span>
          </button>

          <button
            className={activePage === "platform-analytics" ? "active" : ""}
            onClick={() => navigate("platform-analytics")}
          >
            <PlatformAnalyticsIcon />
            <span>Platform Analytics</span>
          </button>

          <button
            className={activePage === "security-audit" ? "active" : ""}
            onClick={() => navigate("security-audit")}
          >
            <SecurityAuditIcon />
            <span>Security &amp; Audit</span>
          </button>

          {/* ── Account — visible to all ───────────────────── */}
          <p className="navigation-label">ACCOUNT</p>

          <button
            className={isSettingsPage ? "active" : ""}
            onClick={() => navigate("settings")}
          >
            <SettingIcon />
            <span>Settings</span>
          </button>

          <button
            className={activePage === "tickets" ? "active" : ""}
            onClick={() => navigate("tickets")}
          >
            <TicketIcon />
            <span>Raise a Ticket</span>
          </button>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
