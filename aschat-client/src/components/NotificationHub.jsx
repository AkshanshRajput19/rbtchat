import React, { useState, useEffect } from "react";
import "./NotificationHub.css";
import {
  getStoredNotifications,
  saveStoredNotifications,
  addNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
  NOTIFICATION_CATEGORIES,
  NOTIFICATIONS_CHANGED_EVENT,
} from "../utils/notificationStore";
import { getSocket } from "../socket";

function formatRelativeTime(isoString) {
  if (!isoString) return "Just now";
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function NotificationHub({ currentUser, onNavigate }) {
  const [notifications, setNotifications] = useState(() => getStoredNotifications(currentUser));
  const [activeTab, setActiveTab] = useState("all"); // "all" | "professional" | "unprofessional" | "unread"
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("all");
  const [toastMessage, setToastMessage] = useState(null);

  const isElevated =
    currentUser?.role === "admin" ||
    currentUser?.role === "manager";

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e?.detail) {
        setNotifications(e.detail);
      } else {
        setNotifications(getStoredNotifications(currentUser));
      }
    };

    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);

    // Attach real WebSocket notification listeners
    const socket = getSocket();
    if (socket) {
      const handleNewApproval = (data) => {
        if (isElevated) {
          addNotification({
            category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
            type: "approval",
            title: `New Applicant: ${data?.name || "Member"}`,
            message: `Application ${data?.applicationId || "APP-NEW"} is waiting in the Approval Hub queue.`,
            actionLabel: "Review Application",
            actionRoute: "approval-hub",
            icon: "🛡️",
            badge: "New Applicant",
          });
        }
      };

      const handleStatusUpdated = (data) => {
        addNotification({
          category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
          type: "approval",
          title: `Application Status: ${data?.approvalStatus?.toUpperCase() || "UPDATED"}`,
          message: data?.reviewNotes
            ? `Admin Notes: ${data.reviewNotes}`
            : `Application ${data?.applicationId || ""} status has updated to ${data?.approvalStatus || "reviewed"}.`,
          actionLabel: isElevated ? "Open Approval Hub" : "View Dashboard",
          actionRoute: isElevated ? "approval-hub" : "user-dashboard",
          icon: data?.approvalStatus === "approved" ? "✅" : "⚠️",
          badge: "Status Alert",
        });
      };

      socket.on("new-approval-application", handleNewApproval);
      socket.on("approval-status-updated", handleStatusUpdated);

      return () => {
        window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, handleUpdate);
        window.removeEventListener("storage", handleUpdate);
        socket.off("new-approval-application", handleNewApproval);
        socket.off("approval-status-updated", handleStatusUpdated);
      };
    }

    return () => {
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [currentUser, isElevated]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Counts
  const totalCount = notifications.length;
  const professionalList = notifications.filter(
    (n) => n.category === NOTIFICATION_CATEGORIES.PROFESSIONAL
  );
  const socialList = notifications.filter(
    (n) => n.category === NOTIFICATION_CATEGORIES.UNPROFESSIONAL
  );
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const unreadProfCount = professionalList.filter((n) => !n.isRead).length;
  const unreadSocialCount = socialList.filter((n) => !n.isRead).length;

  // Filtered list
  const filteredNotifications = notifications.filter((n) => {
    // Tab filter
    if (activeTab === "professional" && n.category !== NOTIFICATION_CATEGORIES.PROFESSIONAL) {
      return false;
    }
    if (activeTab === "unprofessional" && n.category !== NOTIFICATION_CATEGORIES.UNPROFESSIONAL) {
      return false;
    }
    if (activeTab === "unread" && n.isRead) {
      return false;
    }

    // Type filter
    if (selectedTypeFilter !== "all" && n.type !== selectedTypeFilter) {
      return false;
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = n.title?.toLowerCase().includes(q);
      const matchMsg = n.message?.toLowerCase().includes(q);
      const matchBadge = n.badge?.toLowerCase().includes(q);
      if (!matchTitle && !matchMsg && !matchBadge) return false;
    }

    return true;
  });

  const handleMarkAllRead = () => {
    let targetCat = null;
    if (activeTab === "professional") targetCat = NOTIFICATION_CATEGORIES.PROFESSIONAL;
    if (activeTab === "unprofessional") targetCat = NOTIFICATION_CATEGORIES.UNPROFESSIONAL;
    markAllNotificationsAsRead(targetCat);
    showToast("All notifications marked as read.");
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear these notifications?")) {
      let targetCat = null;
      if (activeTab === "professional") targetCat = NOTIFICATION_CATEGORIES.PROFESSIONAL;
      if (activeTab === "unprofessional") targetCat = NOTIFICATION_CATEGORIES.UNPROFESSIONAL;
      clearAllNotifications(targetCat);
      showToast("Notifications cleared.");
    }
  };

  const handleSimulateLiveNotification = (isProfessional = true) => {
    if (isProfessional) {
      addNotification({
        category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
        type: "wallet",
        title: "Credit Deposit Verified (Razorpay)",
        message: "Your payment of ₹250.00 was verified. 250 Credits deposited to your wallet.",
        actionLabel: "View Wallet",
        actionRoute: "wallet",
        icon: "💳",
        badge: "Payout",
      });
      showToast("Live Professional Notification pushed!");
    } else {
      addNotification({
        category: NOTIFICATION_CATEGORIES.UNPROFESSIONAL,
        type: "chat",
        title: "New Team Reaction 🚀",
        message: "Team members reacted with 🚀 and ❤️ in #general-chat!",
        actionLabel: "Open Chat",
        actionRoute: "chats",
        icon: "🎉",
        badge: "Social",
      });
      showToast("Live Social Notification pushed!");
    }
  };

  const handleNotificationAction = (notification) => {
    markNotificationAsRead(notification.id, true);
    if (notification.actionRoute && onNavigate) {
      onNavigate(notification.actionRoute);
    }
  };

  return (
    <div className="notif-hub-container">
      {/* Toast Alert */}
      {toastMessage && <div className="notif-hub-toast">{toastMessage}</div>}

      {/* Header */}
      <header className="notif-hub-header">
        <div className="notif-hub-title-box">
          <div className="notif-hub-title-row">
            <h1>Notification Hub</h1>
            <span className="notif-role-badge">
              {isElevated ? "🛡️ Admin Operations Feed" : "👤 Personal Feed"}
            </span>
            {unreadCount > 0 && (
              <span className="notif-unread-pill-pulse">{unreadCount} New</span>
            )}
          </div>
          <p>
            Central dispatch for all {isElevated ? "platform approvals, system alerts," : "personal updates,"} team chats, wallet events, and community activities.
          </p>
        </div>

        <div className="notif-hub-actions">
          <button
            type="button"
            className="btn-notif-action btn-mark-all"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            title="Mark visible as read"
          >
            ✓ Mark All as Read
          </button>
          <button
            type="button"
            className="btn-notif-action btn-clear-all"
            onClick={handleClearAll}
            disabled={notifications.length === 0}
            title="Clear current feed"
          >
            🗑️ Clear Feed
          </button>
        </div>
      </header>

      {/* Real Category KPI Cards */}
      <div className="notif-category-kpis">
        <div
          className={`notif-kpi-card ${activeTab === "all" ? "active" : ""}`}
          onClick={() => setActiveTab("all")}
        >
          <div className="kpi-icon-box icon-all">🔔</div>
          <div className="kpi-text-box">
            <span className="kpi-name">All Notifications</span>
            <strong className="kpi-num">{totalCount}</strong>
            <span className="kpi-sub">{unreadCount} Unread</span>
          </div>
        </div>

        <div
          className={`notif-kpi-card ${activeTab === "professional" ? "active" : ""}`}
          onClick={() => setActiveTab("professional")}
        >
          <div className="kpi-icon-box icon-prof">💼</div>
          <div className="kpi-text-box">
            <span className="kpi-name">Professional</span>
            <strong className="kpi-num">{professionalList.length}</strong>
            <span className="kpi-sub">
              {unreadProfCount} Unread • {isElevated ? "Approvals & System" : "Account & Wallet"}
            </span>
          </div>
        </div>

        <div
          className={`notif-kpi-card ${activeTab === "unprofessional" ? "active" : ""}`}
          onClick={() => setActiveTab("unprofessional")}
        >
          <div className="kpi-icon-box icon-social">🎉</div>
          <div className="kpi-text-box">
            <span className="kpi-name">Unprofessional &amp; Social</span>
            <strong className="kpi-num">{socialList.length}</strong>
            <span className="kpi-sub">{unreadSocialCount} Unread • Chats &amp; Rewards</span>
          </div>
        </div>

        <div
          className={`notif-kpi-card ${activeTab === "unread" ? "active" : ""}`}
          onClick={() => setActiveTab("unread")}
        >
          <div className="kpi-icon-box icon-unread">⚡</div>
          <div className="kpi-text-box">
            <span className="kpi-name">Unread Priority</span>
            <strong className="kpi-num">{unreadCount}</strong>
            <span className="kpi-sub">Pending Action</span>
          </div>
        </div>
      </div>

      {/* Toolbar: Search, Type Chips & Test Simulator */}
      <div className="notif-hub-toolbar">
        <div className="notif-search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search notifications by title, message, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="btn-clear-notif-search"
              onClick={() => setSearchQuery("")}
            >
              ✕
            </button>
          )}
        </div>

        <div className="notif-type-chips">
          {["all", "approval", "wallet", "chat", "security", "referral"].map((type) => (
            <button
              key={type}
              type="button"
              className={`type-chip ${selectedTypeFilter === type ? "active" : ""}`}
              onClick={() => setSelectedTypeFilter(type)}
            >
              {type === "all"
                ? "All Types"
                : type === "approval"
                ? "🛡️ Approvals"
                : type === "wallet"
                ? "💳 Wallet"
                : type === "chat"
                ? "💬 Chats"
                : type === "security"
                ? "🔐 Security"
                : "🎁 Referrals"}
            </button>
          ))}
        </div>

        <div className="notif-sim-actions">
          <button
            type="button"
            className="btn-sim-notif btn-sim-prof"
            onClick={() => handleSimulateLiveNotification(true)}
            title="Push test official notification"
          >
            + Test Official
          </button>
          <button
            type="button"
            className="btn-sim-notif btn-sim-social"
            onClick={() => handleSimulateLiveNotification(false)}
            title="Push test social notification"
          >
            + Test Social
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="notif-list-container">
        {filteredNotifications.length === 0 ? (
          <div className="notif-empty-state">
            <div className="empty-bell-icon">🔕</div>
            <h3>No notifications here</h3>
            <p>
              {searchQuery
                ? "No alerts matching your search criteria."
                : activeTab === "unread"
                ? "You're all caught up! No unread notifications."
                : `No ${activeTab} notifications at this time.`}
            </p>
          </div>
        ) : (
          <div className="notif-items-stack">
            {filteredNotifications.map((notif) => {
              const isProf = notif.category === NOTIFICATION_CATEGORIES.PROFESSIONAL;

              return (
                <div
                  key={notif.id}
                  className={`notif-card ${!notif.isRead ? "unread" : "read"} ${
                    isProf ? "cat-prof" : "cat-social"
                  }`}
                  onClick={() => markNotificationAsRead(notif.id, true)}
                >
                  <div className="notif-card-icon-box">
                    <span className="notif-icon-symbol">{notif.icon || (isProf ? "💼" : "🎉")}</span>
                    {!notif.isRead && <span className="unread-dot-badge" />}
                  </div>

                  <div className="notif-card-content">
                    <div className="notif-header-line">
                      <div className="notif-title-group">
                        <strong className="notif-title">{notif.title}</strong>
                        {notif.badge && (
                          <span className={`notif-tag ${isProf ? "tag-prof" : "tag-social"}`}>
                            {notif.badge}
                          </span>
                        )}
                        <span className={`notif-category-indicator ${isProf ? "ind-prof" : "ind-social"}`}>
                          {isProf ? "Professional" : "Social"}
                        </span>
                      </div>
                      <span className="notif-time">{formatRelativeTime(notif.timestamp)}</span>
                    </div>

                    <p className="notif-message-text">{notif.message}</p>

                    <div className="notif-bottom-row">
                      {notif.actionLabel && (
                        <button
                          type="button"
                          className={`btn-notif-cta ${isProf ? "cta-prof" : "cta-social"}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNotificationAction(notif);
                          }}
                        >
                          {notif.actionLabel} →
                        </button>
                      )}

                      <div className="notif-card-quick-actions">
                        {!notif.isRead ? (
                          <button
                            type="button"
                            className="btn-card-action btn-mark-read"
                            onClick={(e) => {
                              e.stopPropagation();
                              markNotificationAsRead(notif.id, true);
                              showToast("Marked as read.");
                            }}
                            title="Mark as read"
                          >
                            ✓
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-card-action btn-mark-unread"
                            onClick={(e) => {
                              e.stopPropagation();
                              markNotificationAsRead(notif.id, false);
                              showToast("Marked as unread.");
                            }}
                            title="Mark as unread"
                          >
                            ●
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-card-action btn-card-del"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notif.id);
                            showToast("Notification removed.");
                          }}
                          title="Delete notification"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
