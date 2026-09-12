export const SETTINGS_SECTION_PAGE = {
  general: "settings",
  profile: "profile",
  account: "settings-account",
  privacy: "settings-privacy",
  chats: "settings-chats",
  ai: "settings-ai",
  notifications: "settings-notifications",
  help: "settings-help",
  appearance: "settings-appearance",
  video: "settings-video",
  logoCustomizer: "settings-logo",
};

const SETTINGS_PAGE_SECTION = Object.entries(SETTINGS_SECTION_PAGE).reduce(
  (map, [section, page]) => ({
    ...map,
    [page]: section,
  }),
  {}
);

const PAGE_TITLES = {
  home: "Home",
  dashboard: "Admin Dashboard",
  "approval-hub": "Approval Hub",
  "user-dashboard": "My Dashboard",
  users: "Users",
  chats: "Chats",
  ai: "AI",
  videos: "Knowledgeable Videos",
  events: "Events & Workshops",
  news: "Industry News",
  "live-sessions": "Live Sessions & Queue",
  wallet: "Wallet & Credits",
  refer: "Refer & Share",
  "notifications-hub": "Notification Hub",
  "notification-hub": "Notification Hub",
  "ai-config": "AI Configuration",
  "business-booster": "Business Booster Kit",
  "platform-analytics": "Platform Analytics",
  "security-audit": "Security & Audit",
  subscription: "Subscription Overview",
  allSubscriptions: "All Subscriptions",
  pendingRequests: "Pending Requests",
  plans: "Plans & Packages",
  addPlan: "Add Plan",
  pwaSettings: "PWA Settings",
  paymentHistory: "Payment History",
  customDomain: "Custom Domain",
  tickets: "Support Tickets",
  settings: "General",
  profile: "Profile",
  "settings-account": "Account",
  "settings-privacy": "Privacy",
  "settings-chats": "Chats",
  "settings-ai": "AI Settings",
  "settings-notifications": "Notifications",
  "settings-help": "Help & Feedback",
  "settings-appearance": "Appearance",
  "settings-video": "Video & voice",
  "settings-logo": "Logo Customizer",
};

export function getSettingsSection(page) {
  return SETTINGS_PAGE_SECTION[page] || null;
}

export function getSettingsPageForSection(section) {
  return SETTINGS_SECTION_PAGE[section] || "settings";
}

export function isSettingsLikePage(page) {
  return Boolean(getSettingsSection(page));
}

export function getPageTitle(page) {
  return PAGE_TITLES[page] || "Chats";
}
