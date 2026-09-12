/* ═════════════════════════════════════════════════════════════════════════════
   RBTChat Notification Hub Data Store & Event Manager
   ═════════════════════════════════════════════════════════════════════════════ */

export const NOTIFICATIONS_STORAGE_KEY = "rbtchat_notifications_hub_v2";
export const NOTIFICATIONS_CHANGED_EVENT = "rbtchat-notifications-changed";

export const NOTIFICATION_CATEGORIES = {
  PROFESSIONAL: "professional",
  UNPROFESSIONAL: "unprofessional", // Social, Casual, Community
};

export function getInitialNotificationsForRole(currentUser) {
  const isElevated =
    currentUser?.role === "admin" ||
    currentUser?.role === "manager";
  const userName = currentUser?.name || "Member";
  const now = Date.now();

  if (isElevated) {
    return [
      // ── Admin Professional ───────────────────────────────────────
      {
        id: "notif-adm-1",
        category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
        type: "approval",
        title: "Approval Hub: Pending Applicant Queue",
        message: "New applicant verification submissions are awaiting your administrative review in the Approval Hub.",
        timestamp: new Date(now - 1000 * 60 * 8).toISOString(),
        isRead: false,
        priority: "high",
        actionLabel: "Open Approval Hub",
        actionRoute: "approval-hub",
        icon: "🛡️",
        badge: "Admin Queue",
      },
      {
        id: "notif-adm-2",
        category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
        type: "security",
        title: "Enterprise TLS 1.3 & Node Security Active",
        message: "System scan verified 0 vulnerabilities. All MongoDB local connections and encrypted sockets are healthy.",
        timestamp: new Date(now - 1000 * 60 * 35).toISOString(),
        isRead: false,
        priority: "normal",
        actionLabel: "Security Center",
        actionRoute: "security-audit",
        icon: "🔐",
        badge: "Security",
      },
      {
        id: "notif-adm-3",
        category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
        type: "wallet",
        title: "Razorpay Payment Gateway Synced",
        message: "Workspace billing gateway is active with 1 INR = 1 Credit automated ledger conversion.",
        timestamp: new Date(now - 1000 * 60 * 120).toISOString(),
        isRead: true,
        priority: "normal",
        actionLabel: "Wallet & Ledger",
        actionRoute: "wallet",
        icon: "💳",
        badge: "Finance",
      },
      {
        id: "notif-adm-4",
        category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
        type: "analytics",
        title: "Platform Telemetry Report Generated",
        message: "Daily workspace conversation velocity and user registration metrics have updated.",
        timestamp: new Date(now - 1000 * 60 * 300).toISOString(),
        isRead: true,
        priority: "normal",
        actionLabel: "View Analytics",
        actionRoute: "platform-analytics",
        icon: "📊",
        badge: "Telemetry",
      },

      // ── Admin Social ─────────────────────────────────────────────
      {
        id: "notif-soc-adm-1",
        category: NOTIFICATION_CATEGORIES.UNPROFESSIONAL,
        type: "chat",
        title: "Team Collaboration in #announcements",
        message: `${userName}: Team members are active in general chat discussions. Check live rooms!`,
        timestamp: new Date(now - 1000 * 60 * 15).toISOString(),
        isRead: false,
        priority: "normal",
        actionLabel: "Open Chats",
        actionRoute: "chats",
        icon: "💬",
        badge: "Team",
      },
      {
        id: "notif-soc-adm-2",
        category: NOTIFICATION_CATEGORIES.UNPROFESSIONAL,
        type: "referral",
        title: "Affiliate Referral Funnel Active 🎁",
        message: "Your administrator referral invite links are generating workspace traffic.",
        timestamp: new Date(now - 1000 * 60 * 180).toISOString(),
        isRead: true,
        priority: "normal",
        actionLabel: "Referral Portal",
        actionRoute: "refer",
        icon: "🎁",
        badge: "Growth",
      },
    ];
  }

  // ── Member / Regular User Notifications ───────────────────────────
  return [
    // ── Member Professional ─────────────────────────────────────────
    {
      id: "notif-user-1",
      category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
      type: "approval",
      title: "Workspace Account Verified",
      message: `Welcome to RBTChat, ${userName}! Your account profile and permissions are active.`,
      timestamp: new Date(now - 1000 * 60 * 10).toISOString(),
      isRead: false,
      priority: "high",
      actionLabel: "Open Chats",
      actionRoute: "chats",
      icon: "✨",
      badge: "Account",
    },
    {
      id: "notif-user-2",
      category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
      type: "wallet",
      title: "Welcome Credits Deposited 👛",
      message: "50 complimentary workspace credits have been added to your personal balance for AI and HD calls.",
      timestamp: new Date(now - 1000 * 60 * 40).toISOString(),
      isRead: false,
      priority: "normal",
      actionLabel: "Check Wallet",
      actionRoute: "wallet",
      icon: "👛",
      badge: "Credits",
    },
    {
      id: "notif-user-3",
      category: NOTIFICATION_CATEGORIES.PROFESSIONAL,
      type: "security",
      title: "Device Security Verified",
      message: "Signed in securely on this browser. Two-Factor Authentication (2FA) is available in Security Settings.",
      timestamp: new Date(now - 1000 * 60 * 120).toISOString(),
      isRead: true,
      priority: "normal",
      actionLabel: "Device Security",
      actionRoute: "security-audit",
      icon: "🔒",
      badge: "Security",
    },

    // ── Member Social ───────────────────────────────────────────────
    {
      id: "notif-soc-usr-1",
      category: NOTIFICATION_CATEGORIES.UNPROFESSIONAL,
      type: "chat",
      title: "New Message in RBTChat Community 💬",
      message: "Join ongoing discussions with colleagues, share documents, and try instant video queues.",
      timestamp: new Date(now - 1000 * 60 * 5).toISOString(),
      isRead: false,
      priority: "high",
      actionLabel: "Start Chatting",
      actionRoute: "chats",
      icon: "💬",
      badge: "Social",
    },
    {
      id: "notif-soc-usr-2",
      category: NOTIFICATION_CATEGORIES.UNPROFESSIONAL,
      type: "referral",
      title: "Share & Earn ₹50 Referral Bonus 🎁",
      message: "Invite friends or colleagues to RBTChat with your personalized referral link to unlock free credits.",
      timestamp: new Date(now - 1000 * 60 * 90).toISOString(),
      isRead: false,
      priority: "normal",
      actionLabel: "Get My Link",
      actionRoute: "refer",
      icon: "🎁",
      badge: "Rewards",
    },
    {
      id: "notif-soc-usr-3",
      category: NOTIFICATION_CATEGORIES.UNPROFESSIONAL,
      type: "reaction",
      title: "Community Badge Available 🌟",
      message: "Complete your profile picture and connect with 3 contacts to earn your verified badge!",
      timestamp: new Date(now - 1000 * 60 * 360).toISOString(),
      isRead: true,
      priority: "normal",
      actionLabel: "View Profile",
      actionRoute: "profile",
      icon: "🏆",
      badge: "Achievement",
    },
  ];
}

export function getStoredNotifications(currentUser = null) {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) {
      const initial = getInitialNotificationsForRole(currentUser);
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getInitialNotificationsForRole(currentUser);
  } catch (e) {
    console.error("Failed to read stored notifications:", e);
    return getInitialNotificationsForRole(currentUser);
  }
}

export function saveStoredNotifications(notifications) {
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
    window.dispatchEvent(
      new CustomEvent(NOTIFICATIONS_CHANGED_EVENT, { detail: notifications })
    );
  } catch (e) {
    console.error("Failed to save notifications:", e);
  }
}

export function addNotification(notification) {
  const current = getStoredNotifications();
  const newEntry = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toISOString(),
    isRead: false,
    ...notification,
  };
  const updated = [newEntry, ...current];
  saveStoredNotifications(updated);
  return newEntry;
}

export function markNotificationAsRead(id, isRead = true) {
  const current = getStoredNotifications();
  const updated = current.map((n) => (n.id === id ? { ...n, isRead } : n));
  saveStoredNotifications(updated);
}

export function markAllNotificationsAsRead(category = null) {
  const current = getStoredNotifications();
  const updated = current.map((n) => {
    if (!category || n.category === category) {
      return { ...n, isRead: true };
    }
    return n;
  });
  saveStoredNotifications(updated);
}

export function deleteNotification(id) {
  const current = getStoredNotifications();
  const updated = current.filter((n) => n.id !== id);
  saveStoredNotifications(updated);
}

export function clearAllNotifications(category = null) {
  if (!category) {
    saveStoredNotifications([]);
  } else {
    const current = getStoredNotifications();
    const updated = current.filter((n) => n.category !== category);
    saveStoredNotifications(updated);
  }
}

export function getUnreadNotificationsCount(category = null) {
  const list = getStoredNotifications();
  return list.filter((n) => !n.isRead && (!category || n.category === category)).length;
}
