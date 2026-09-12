import { useEffect, useState, useRef } from "react";
import AvatarViewer from "./AvatarViewer";
import { getSettingsPageForSection } from "./settingsSections";
import { CHAT_WALLPAPERS, getWallpaperById } from "./chatWallpapers";
import HomeWallpaperCustomizer from "./HomeWallpaperCustomizer";
import { useRole } from "../context/RoleContext";
import { useAppBranding, saveBranding, resetBranding, PRESET_LOGOS, DEFAULT_BRANDING } from "../utils/branding";
import "./Settings.css";
import { uploadAvatar, deleteAvatar, updateUserProfile, checkUsernameAvailability, getActiveServerOrigin } from "../api";
import { useToast } from "../context/ToastContext";

const SETTINGS_STORAGE_KEY = "rbtchatPreferences";

export const DOMAIN_EXPERTISE_OPTIONS = [
  "Business Operations / Supply Chain",
  "Business Strategy",
  "Channel Sales / Distribution",
  "Design Thinking",
  "Enterprise Sales",
  "Financial Management",
  "Fund Raising",
  "Go-To-Market",
  "Legal / Compliance",
  "Marketing",
  "Resource Management",
  "SaaS Strategy",
  "Team Building",
  "Technology"
];

export const INDUSTRY_SPECIALISATION_OPTIONS = [
  "Big Data",
  "Buy Now Pay Later (BNPL)",
  "CFO Suite",
  "Commerce Enablers",
  "Consumer Banking and Lending",
  "Cyber Security",
  "Embedded Finance",
  "Enterprise SaaS",
  "ESG / Sustainability",
  "Fraud Detection",
  "Gaming",
  "Hardware",
  "Inclusive lending",
  "InsurTech",
  "Lending / CreditTech",
  "Money Movement",
  "Open Banking",
  "Other",
  "Payments & Payment Infrastructure",
  "Real Estate FinTech",
  "Regulatory Tech (RegTech)",
  "Retail",
  "Risk and Identity",
  "Supply Chain & Logistics",
  "Supply Chain Finance",
  "Telecom",
  "Web3",
  "Others"
];

export const COUNTRIES_LIST = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "Singapore",
  "United Arab Emirates",
  "France",
  "Japan",
  "Netherlands",
  "Brazil",
  "South Africa",
  "Other"
];

const DEFAULT_PREFERENCES = {
  profile: {
    username: "",
    about: "",
    organization: "",
    designation: "",
    headline: "",
    country: "India",
    state: "",
    city: "",
    website: "",
    linkedin: "",
    xTwitter: "",
    youtube: "",
    facebook: "",
    instagram: "",
    aadhaarNumber: "",
    panCardNumber: "",
    domains: [],
    specialisations: []
  },
  general: {
    startAtLogin: false,
    minimizeToTray: true,
    language: "British English",
    fontSize: "90%",
  },
  account: {
    securityNotifications: true,
    loginAlerts: true,
    emailRecovery: true,
  },
  privacy: {
    lastSeen: "Nobody, Everyone",
    profilePicture: "Everyone",
    aboutVisibility: "Everyone",
    statusVisibility: "462 contacts excluded",
    readReceipts: true,
    defaultMessageTimer: "Off",
    groups: "Everyone",
    blockedContacts: "22",
    appLock: false,
  },
  chats: {
    wallpaper: "Aurora dusk",
    mediaUploadQuality: "HD",
    mediaAutoDownload: "Wi-Fi and cellular",
    spellCheck: true,
    emojiReplacement: true,
    enterIsSend: true,
  },
  ai: {
    assistantMode: "Balanced",
    smartReplies: true,
    summaries: true,
    translationHelp: true,
    toneGuide: "Professional",
    workspaceMemory: "Pinned chats only",
  },
  notifications: {
    showBanner: "Always",
    taskbarBadge: "Always",
    messages: true,
    groups: true,
    status: true,
    calls: true,
    showPreviews: true,
    outgoingSounds: false,
  },
  appearance: {
    density: "Comfortable",
    accentStyle: "Electric indigo",
    animations: true,
  },
  video: {
    camera: "Default camera",
    microphone: "Default microphone",
    speakers: "Default speakers",
  },
};

function mergePreferences(storedPreferences = {}) {
  return Object.fromEntries(
    Object.entries(DEFAULT_PREFERENCES).map(([sectionName, sectionDefaults]) => [
      sectionName,
      {
        ...sectionDefaults,
        ...(storedPreferences[sectionName] || {}),
      },
    ])
  );
}

function loadPreferences() {
  if (typeof window === "undefined") {
    return mergePreferences();
  }

  try {
    const storedValue = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    return mergePreferences(storedValue ? JSON.parse(storedValue) : {});
  } catch {
    return mergePreferences();
  }
}

function calculateProfileCompletion(form, hasAvatar) {
  let score = 0;
  if (hasAvatar) score += 10;
  if (form?.name && form.name.trim().length >= 2) score += 10;
  if (form?.username && form.username.trim().length >= 3) score += 10; // Unique Username
  if (form?.headline && form.headline.trim().length > 0) score += 10;
  if (form?.about && form.about.trim().length > 0) score += 10;
  if (form?.organization && form.organization.trim().length > 0) score += 10;
  if (form?.designation && form.designation.trim().length > 0) score += 5;
  if (form?.country && form.country.trim().length > 0) score += 5;
  if ((form?.state && form.state.trim().length > 0) || (form?.city && form.city.trim().length > 0)) score += 5;
  if (form?.website || form?.linkedin || form?.xTwitter || form?.youtube || form?.facebook || form?.instagram) score += 5;
  if (Array.isArray(form?.domains) && form.domains.length > 0) score += 10;
  if (Array.isArray(form?.specialisations) && form.specialisations.length > 0) score += 10;
  return Math.min(100, score);
}

function buildInitialProfileForm(currentUser, profilePreferences = {}) {
  const p = profilePreferences || {};
  return {
    name: currentUser?.name || "",
    username: currentUser?.username || p.username || "",
    email: currentUser?.email || "",
    organization: currentUser?.organization || p.organization || "",
    designation: currentUser?.designation || p.designation || "",
    headline: currentUser?.headline || p.headline || "",
    about: currentUser?.about || p.about || "",
    country: currentUser?.country || p.country || "India",
    state: currentUser?.state || p.state || "",
    city: currentUser?.city || p.city || "",
    website: currentUser?.socialLinks?.website || currentUser?.website || p.website || "",
    linkedin: currentUser?.socialLinks?.linkedin || currentUser?.linkedin || p.linkedin || "",
    xTwitter: currentUser?.socialLinks?.xTwitter || currentUser?.xTwitter || p.xTwitter || "",
    youtube: currentUser?.socialLinks?.youtube || currentUser?.youtube || p.youtube || "",
    facebook: currentUser?.socialLinks?.facebook || currentUser?.facebook || p.facebook || "",
    instagram: currentUser?.socialLinks?.instagram || currentUser?.instagram || p.instagram || "",
    aadhaarNumber: currentUser?.aadhaarNumber || p.aadhaarNumber || "",
    panCardNumber: currentUser?.panCardNumber || p.panCardNumber || "",
    domains: Array.isArray(currentUser?.domains) && currentUser.domains.length > 0
      ? currentUser.domains
      : (Array.isArray(p.domains) ? p.domains : []),
    specialisations: Array.isArray(currentUser?.specialisations) && currentUser.specialisations.length > 0
      ? currentUser.specialisations
      : (Array.isArray(p.specialisations) ? p.specialisations : []),
  };
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function ToggleButton({ checked, onClick, label }) {
  return (
    <button
      type="button"
      className={`settings-toggle ${checked ? "on" : ""}`}
      onClick={onClick}
      aria-label={label}
      aria-pressed={checked}
    >
      <span />
    </button>
  );
}

function SectionHeader({ title, description, onBack }) {
  return (
    <div className="settings-view-header">
      <button
        type="button"
        className="settings-back-button"
        onClick={onBack}
        aria-label="Go back"
      >
        <BackIcon />
      </button>

      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

function ToggleRow({ label, description, checked, onToggle }) {
  return (
    <div className="settings-row">
      <div className="settings-row-copy">
        <strong>{label}</strong>
        {description ? <p>{description}</p> : null}
      </div>

      <ToggleButton checked={checked} onClick={onToggle} label={label} />
    </div>
  );
}

function SelectRow({ label, description, value, options, onChange }) {
  return (
    <div className="settings-row">
      <div className="settings-row-copy">
        <strong>{label}</strong>
        {description ? <p>{description}</p> : null}
      </div>

      <label className="settings-select-wrap">
        <span className="settings-sr-only">{label}</span>
        <select
          className="settings-select"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function ActionRow({ label, description, value, onClick }) {
  return (
    <button type="button" className="settings-nav-row" onClick={onClick}>
      <div className="settings-row-copy">
        <strong>{label}</strong>
        {description ? <p>{description}</p> : null}
      </div>

      <div className="settings-row-end">
        {value ? <span className="settings-row-value">{value}</span> : null}
        <ChevronRightIcon />
      </div>
    </button>
  );
}

function ShortcutCard({ badge, title, detail, onClick }) {
  return (
    <button type="button" className="settings-shortcut-card" onClick={onClick}>
      <span className="settings-shortcut-badge">{badge}</span>
      <strong>{title}</strong>
      <p>{detail}</p>
    </button>
  );
}

function Settings({
  currentUser,
  section,
  returnPage,
  theme,
  onThemeChange,
  onNavigate,
  onLogout,
  onProfileSave,
}) {
  const { isAdmin } = useRole();
  const branding = useAppBranding();
  const toast = useToast();
  const [preferences, setPreferences] = useState(loadPreferences);
  const [notice, setNotice] = useState("");
  const [profileForm, setProfileForm] = useState(() =>
    buildInitialProfileForm(currentUser, loadPreferences().profile)
  );

  // Logo Customizer States (Admin only)
  const [customLogoUrl, setCustomLogoUrl] = useState(branding.logoUrl || "/logo.png");
  const [customAppName, setCustomAppName] = useState(branding.appName || "RBTChat");
  const [customTagline, setCustomTagline] = useState(branding.tagline || "Administrator Workspace");
  const [logoUploadError, setLogoUploadError] = useState("");
  const logoFileInputRef = useRef(null);

  // Change Password States (Profile section)
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [passwordStep, setPasswordStep] = useState("request"); // "request" | "verify"
  const [inputEmail, setInputEmail] = useState("");
  const [passwordOtp, setPasswordOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [otpSentNotice, setOtpSentNotice] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSendPasswordOtp = async () => {
    setPasswordError("");
    const trimmedEmail = inputEmail.trim().toLowerCase();
    if (!trimmedEmail) {
      setPasswordError("Please enter your registered email address.");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await api.post("/users/change-password/send-otp", {
        email: trimmedEmail,
      });
      if (res.data.success) {
        setOtpSentNotice(res.data.message || `Verification code sent to ${trimmedEmail}`);
        setPasswordStep("verify");
        setResendCooldown(60);
      }
    } catch (err) {
      setPasswordError(err.response?.data?.message || "Failed to send verification code. Please check the email entered.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleVerifyAndUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwordOtp.trim() || passwordOtp.trim().length !== 6) {
      setPasswordError("Please enter the complete 6-digit verification code.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await api.post("/users/change-password/verify", {
        otp: passwordOtp.trim(),
        newPassword: newPassword,
      });

      if (res.data.success) {
        setPasswordSuccess(res.data.message || "Password updated successfully!");
        setNotice("Your password has been changed successfully!");
        setTimeout(() => {
          setChangePasswordModalOpen(false);
          setPasswordStep("request");
          setPasswordOtp("");
          setNewPassword("");
          setConfirmPassword("");
          setPasswordSuccess("");
        }, 1800);
      }
    } catch (err) {
      setPasswordError(err.response?.data?.message || "Failed to update password. Please check your verification code.");
    } finally {
      setPasswordLoading(false);
    }
  };

  useEffect(() => {
    setCustomLogoUrl(branding.logoUrl || "/logo.png");
    setCustomAppName(branding.appName || "RBTChat");
    setCustomTagline(branding.tagline || "Administrator Workspace");
  }, [branding]);

  useEffect(() => {
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify(preferences)
    );
  }, [preferences]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setNotice("");
    }, 3200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [notice]);

  useEffect(() => {
    if (section !== "profile") {
      return;
    }

    setProfileForm(buildInitialProfileForm(currentUser, preferences.profile));
    setAvatarUrl(
      currentUser?.avatar
        ? `${getActiveServerOrigin()}/uploads/avatars/${currentUser.avatar}`
        : null
    );
  }, [currentUser, preferences.profile, section]);

  const initials = currentUser.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const [avatarUrl, setAvatarUrl] = useState(() => {
    return currentUser?.avatar
      ? `${getActiveServerOrigin()}/uploads/avatars/${currentUser.avatar}`
      : null;
  });
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [profileActiveTab, setProfileActiveTab] = useState("basic"); // "basic" | "domain"
  const [usernameStatus, setUsernameStatus] = useState({ available: null, message: "" });

  const completionPercentage = calculateProfileCompletion(profileForm, Boolean(avatarUrl));

  const handleSettingsUsernameChange = async (val) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    setProfileForm((prev) => ({ ...prev, username: clean }));

    if (clean === currentUser?.username) {
      setUsernameStatus({ available: true, message: "Your current username" });
      return;
    }

    if (clean.length < 3) {
      setUsernameStatus({ available: false, message: "Minimum 3 characters" });
      return;
    }

    try {
      const res = await checkUsernameAvailability(clean);
      if (res?.available) {
        setUsernameStatus({ available: true, message: `@${clean} is available!` });
      } else {
        setUsernameStatus({ available: false, message: res?.message || "Already taken" });
      }
    } catch {
      // Ignore
    }
  };

  const updateSection = (sectionName, updater) => {
    setPreferences((currentPreferences) => ({
      ...currentPreferences,
      [sectionName]:
        typeof updater === "function"
          ? updater(currentPreferences[sectionName])
          : {
              ...currentPreferences[sectionName],
              ...updater,
            },
    }));
  };

  const navigateToSection = (nextSection) => {
    onNavigate(getSettingsPageForSection(nextSection));
  };

  const goBack = () => {
    onNavigate(section === "general" ? returnPage || "dashboard" : "settings");
  };

  const handleProfileSave = async (showNotification = true) => {
    const trimmedName = profileForm.name?.trim() || currentUser.name;
    const cleanUsername = (profileForm.username || "").toLowerCase().trim().replace(/^@/, "");
    const payload = {
      name: trimmedName,
      username: cleanUsername,
      organization: profileForm.organization?.trim() || "",
      designation: profileForm.designation?.trim() || "",
      headline: profileForm.headline?.trim() || "",
      about: profileForm.about?.trim() || "",
      country: profileForm.country?.trim() || "India",
      state: profileForm.state?.trim() || "",
      city: profileForm.city?.trim() || "",
      socialLinks: {
        website: profileForm.website?.trim() || "",
        linkedin: profileForm.linkedin?.trim() || "",
        xTwitter: profileForm.xTwitter?.trim() || "",
        youtube: profileForm.youtube?.trim() || "",
        facebook: profileForm.facebook?.trim() || "",
        instagram: profileForm.instagram?.trim() || "",
      },
      aadhaarNumber: profileForm.aadhaarNumber?.trim() || "",
      panCardNumber: profileForm.panCardNumber?.trim() || "",
      domains: profileForm.domains || [],
      specialisations: profileForm.specialisations || [],
    };

    try {
      const res = await updateUserProfile(payload);
      if (res?.user) {
        onProfileSave?.(res.user);
      } else {
        onProfileSave?.({
          ...currentUser,
          ...payload,
        });
      }
    } catch (err) {
      console.warn("Profile update backend fallback:", err);
      onProfileSave?.({
        ...currentUser,
        ...payload,
      });
    }

    updateSection("profile", {
      ...payload,
      website: profileForm.website?.trim() || "",
      linkedin: profileForm.linkedin?.trim() || "",
      xTwitter: profileForm.xTwitter?.trim() || "",
      youtube: profileForm.youtube?.trim() || "",
      facebook: profileForm.facebook?.trim() || "",
      instagram: profileForm.instagram?.trim() || "",
    });

    setNotice("Profile changes saved.");
    if (showNotification) {
      toast.success("Profile information updated successfully!", "Profile Saved");
    }
  };

  const handleDomainToggle = (domain) => {
    setProfileForm((prev) => {
      const current = prev.domains || [];
      if (current.includes(domain)) {
        return { ...prev, domains: current.filter((d) => d !== domain) };
      }
      if (current.length >= 5) {
        toast.warning("You can select a maximum of 5 domain expertise options.", "Limit Reached");
        return prev;
      }
      return { ...prev, domains: [...current, domain] };
    });
  };

  const handleSpecialisationToggle = (spec) => {
    setProfileForm((prev) => {
      const current = prev.specialisations || [];
      if (current.includes(spec)) {
        return { ...prev, specialisations: current.filter((s) => s !== spec) };
      }
      if (current.length >= 5) {
        toast.warning("You can select a maximum of 5 industry specialisations.", "Limit Reached");
        return prev;
      }
      return { ...prev, specialisations: [...current, spec] };
    });
  };

  const handleLogoutClick = async () => {
    const confirmed = await toast.confirm({
      title: "Logout Confirmation",
      message: "Are you sure you want to sign out? Any unsaved changes may be lost.",
      confirmText: "Logout",
      cancelText: "Stay",
      isDanger: true,
    });

    if (confirmed) {
      onLogout?.();
    }
  };

  const copyDiagnostics = async () => {
    const diagnostics = {
      theme,
      section,
      preferences,
      generatedAt: "2026-07-22",
    };

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(diagnostics, null, 2)
      );
      setNotice("Diagnostics copied to clipboard.");
    } catch {
      setNotice("Could not copy diagnostics. Clipboard access was denied.");
    }
  };

  const sectionMeta = {
    general: {
      title: "General",
      description:
        "Desktop-style preferences, shortcuts, and WhatsApp-inspired workspace controls.",
    },
    profile: {
      title: "Profile",
      description:
        "Update your public identity, contact email, and the message people see first.",
    },
    account: {
      title: "Account",
      description:
        "Security notices, account exports, and key ownership controls.",
    },
    privacy: {
      title: "Privacy",
      description:
        "Choose who can see your activity, status, and profile details.",
    },
    chats: {
      title: "Chats",
      description:
        "Control themes, message composition, media handling, and wallpaper choices.",
    },
    ai: {
      title: "AI Settings",
      description:
        "Tune smart replies, summaries, translation help, and assistant behavior.",
    },
    notifications: {
      title: "Notifications",
      description:
        "Decide how message, group, status, and call alerts should behave.",
    },
    help: {
      title: "Help & Feedback",
      description:
        "Reach support, export diagnostics, and capture product feedback quickly.",
    },
    appearance: {
      title: "Appearance",
      description:
        "Switch themes and refine how dense, animated, and vivid the interface feels.",
    },
    video: {
      title: "Video & voice",
      description:
        "Pick the camera, microphone, and speakers used during calls.",
    },
    logoCustomizer: {
      title: "Logo Customizer",
      description:
        "White-label branding controls: customize app logo, name, and assets for third-party clients.",
    },
  };

  const renderGeneral = () => (
    <div className="settings-split-grid">
      <section className="settings-card settings-card-large">
        <div className="settings-alert">
          <span className="settings-alert-badge">WIN</span>
          <div>
            <strong>Windows settings</strong>
            <p>
              Startup and desktop notification hooks are modelled after WhatsApp
              Desktop and ready for OS integration.
            </p>
          </div>
        </div>

        <div className="settings-group">
          <h3>Startup and close</h3>
          <ToggleRow
            label="Start RBTChat at login"
            description="Launch the workspace as soon as Windows finishes signing in."
            checked={preferences.general.startAtLogin}
            onToggle={() =>
              updateSection("general", (currentSection) => ({
                ...currentSection,
                startAtLogin: !currentSection.startAtLogin,
              }))
            }
          />
          <ToggleRow
            label="Minimise to system tray"
            description="Keep the workspace active after closing the main window."
            checked={preferences.general.minimizeToTray}
            onToggle={() =>
              updateSection("general", (currentSection) => ({
                ...currentSection,
                minimizeToTray: !currentSection.minimizeToTray,
              }))
            }
          />
        </div>

        <div className="settings-group">
          <h3>Display</h3>
          <SelectRow
            label="Language"
            description="Choose the language used across settings and chat tools."
            value={preferences.general.language}
            options={[
              "British English",
              "American English",
              "Hindi",
              "Spanish",
            ]}
            onChange={(nextValue) =>
              updateSection("general", { language: nextValue })
            }
          />
          <SelectRow
            label="Font size"
            description="Scale message and settings text to match your desktop setup."
            value={preferences.general.fontSize}
            options={["90%", "100%", "110%", "125%"]}
            onChange={(nextValue) =>
              updateSection("general", { fontSize: nextValue })
            }
          />
        </div>

        <div className="settings-group">
          <h3>Workspace status</h3>
          <ActionRow
            label="Open profile"
            description="Review the public name, email, and bio shown in the menu."
            value={currentUser.name}
            onClick={() => navigateToSection("profile")}
          />
          <ActionRow
            label="Appearance"
            description="Choose light or dark mode and refine the visual density."
            value={theme === "light" ? "Light mode" : "Dark mode"}
            onClick={() => navigateToSection("appearance")}
          />
        </div>

        {isAdmin && (
          <div className="settings-group">
            <h3>Administration & White-Label</h3>
            <ActionRow
              label="Logo Customizer"
              description="Replace workspace brand logo and app title for third-party clients."
              value={branding.appName || "RBTChat"}
              onClick={() => navigateToSection("logoCustomizer")}
            />
          </div>
        )}
      </section>

      <aside className="settings-card">
        <h3>Quick access</h3>
        <div className="settings-shortcuts">
          {isAdmin && (
            <ShortcutCard
              badge="🎨"
              title="Logo Customizer"
              detail="White-label app logo & brand"
              onClick={() => navigateToSection("logoCustomizer")}
            />
          )}
          <ShortcutCard
            badge="VV"
            title="Video & voice"
            detail="Camera, microphone, and speakers"
            onClick={() => navigateToSection("video")}
          />
          <ShortcutCard
            badge="AC"
            title="Account"
            detail="Security notices and exports"
            onClick={() => navigateToSection("account")}
          />
          <ShortcutCard
            badge="PR"
            title="Privacy"
            detail="Visibility and app lock"
            onClick={() => navigateToSection("privacy")}
          />
          <ShortcutCard
            badge="CH"
            title="Chats"
            detail="Theme, wallpaper, and typing"
            onClick={() => navigateToSection("chats")}
          />
          <ShortcutCard
            badge="AI"
            title="AI Settings"
            detail="Replies, summaries, and tone"
            onClick={() => navigateToSection("ai")}
          />
          <ShortcutCard
            badge="NT"
            title="Notifications"
            detail="Banners, badges, and sounds"
            onClick={() => navigateToSection("notifications")}
          />
          <ShortcutCard
            badge="HB"
            title="Help & Feedback"
            detail="Support, diagnostics, and ideas"
            onClick={() => navigateToSection("help")}
          />
          <ShortcutCard
            badge="TH"
            title="Theme"
            detail="Light or dark mode"
            onClick={() => navigateToSection("appearance")}
          />
        </div>

        <div className="settings-mini-card">
          <strong>Current setup</strong>
          <p>{theme === "light" ? "Light mode" : "Dark mode"} active</p>
          <p>{preferences.general.language}</p>
          <p>{preferences.general.fontSize} text scale</p>
        </div>

        <button
          type="button"
          className="settings-danger-button"
          onClick={handleLogoutClick}
        >
          Logout
        </button>
      </aside>
    </div>
  );

  const renderProfile = () => (
    <section className="settings-card settings-card-large mentor-profile-main-card">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            setAvatarUploading(true);
            const res = await uploadAvatar(f);
            const url = `${getActiveServerOrigin()}/uploads/avatars/${res.avatar}`;
            setAvatarUrl(url);
            setNotice("Avatar uploaded.");
            toast.success("Profile photo uploaded successfully.", "Photo Updated");
            onProfileSave?.({ avatar: res.avatar });
          } catch (err) {
            console.error(err);
            setNotice("Could not upload avatar.");
            toast.error("Could not upload avatar image.", "Upload Error");
          } finally {
            setAvatarUploading(false);
            e.target.value = null;
          }
        }}
      />

      {/* ── Top Header with Live Profile Completion Progress & Submit Button ── */}
      <div className="mentor-profile-header">
        <div className="mentor-profile-title-block">
          <h2 className="mentor-profile-title">Edit profile</h2>
          <p className="mentor-profile-subtitle">
            Manage your mentor profile information &amp; domain expertise
          </p>
        </div>

        <div className="mentor-profile-header-actions">
          <div className="mentor-completion-badge">
            <span className="mentor-completion-label">Profile completion</span>
            <div className="mentor-completion-bar-track">
              <div
                className="mentor-completion-bar-fill"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <span className="mentor-completion-percent">{completionPercentage}%</span>
          </div>

          <button
            type="button"
            className="mentor-profile-submit-top-btn"
            onClick={() => handleProfileSave(true)}
          >
            SUBMIT
          </button>
        </div>
      </div>

      {/* ── Tabs Bar ── */}
      <div className="mentor-profile-tabs">
        <button
          type="button"
          className={`mentor-profile-tab-btn ${profileActiveTab === "basic" ? "active" : ""}`}
          onClick={() => setProfileActiveTab("basic")}
        >
          Basic Information
        </button>
        <button
          type="button"
          className={`mentor-profile-tab-btn ${profileActiveTab === "domain" ? "active" : ""}`}
          onClick={() => setProfileActiveTab("domain")}
        >
          Domain Expertise
        </button>
      </div>

      {/* ── Tab 1: Basic Information ── */}
      {profileActiveTab === "basic" && (
        <div className="mentor-tab-content">
          {/* Top Row: Photo/Logo Upload & Name, Org, Designation */}
          <div className="mentor-basic-top-row">
            {/* Upload Area */}
            <div className="mentor-photo-column">
              <label className="mentor-field-label">
                Photo/Logo <span className="mentor-req-star">*</span>
              </label>
              <div
                className={`mentor-photo-upload-box ${avatarUrl ? "has-avatar" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                title="Click to upload/change profile photo"
              >
                {avatarUrl ? (
                  <div className="mentor-avatar-preview-wrap">
                    <img src={avatarUrl} alt="Avatar" className="mentor-avatar-preview-img" />
                    <div className="mentor-avatar-overlay">
                      <span>Change</span>
                    </div>
                  </div>
                ) : (
                  <div className="mentor-photo-placeholder">
                    <svg className="mentor-upload-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="mentor-upload-btn-text">
                      {avatarUploading ? "UPLOADING…" : "UPLOAD"}
                    </span>
                  </div>
                )}
              </div>
              <p className="mentor-photo-allowed-hint">
                Allowed file types: png, jpg, jpeg and max size of 10mb.
              </p>
              {avatarUrl && (
                <button
                  type="button"
                  className="mentor-photo-remove-btn"
                  onClick={async (e) => {
                    e.stopPropagation();
                    const confirmRemove = await toast.confirm({
                      title: "Remove Photo",
                      message: "Are you sure you want to remove your profile photo?",
                      confirmText: "Remove",
                      cancelText: "Cancel",
                      isDanger: true,
                    });
                    if (!confirmRemove) return;
                    try {
                      await deleteAvatar();
                      setAvatarUrl(null);
                      toast.success("Profile photo removed successfully.", "Removed");
                      onProfileSave?.({ avatar: "" });
                    } catch (err) {
                      toast.error("Could not delete avatar.", "Error");
                    }
                  }}
                >
                  Remove photo
                </button>
              )}
            </div>

            {/* Name, Username, Organization, Designation Fields */}
            <div className="mentor-names-grid">
              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  Name <span className="mentor-req-star">*</span>
                </label>
                <input
                  type="text"
                  className="mentor-input"
                  placeholder="Your full name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  Unique Username <span className="mentor-req-star">*</span>
                  {usernameStatus.message && (
                    <span
                      style={{
                        marginLeft: 8,
                        fontSize: 11,
                        fontWeight: 700,
                        color: usernameStatus.available ? "#10b981" : "#f43f5e",
                      }}
                    >
                      {usernameStatus.available ? "✓ " : "✕ "}
                      {usernameStatus.message}
                    </span>
                  )}
                </label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 12,
                      fontWeight: 800,
                      color: "#ec4899",
                      fontSize: 14,
                    }}
                  >
                    @
                  </span>
                  <input
                    type="text"
                    style={{ paddingLeft: 30 }}
                    className="mentor-input"
                    placeholder="unique_handle (e.g. akshansh19)"
                    value={profileForm.username || ""}
                    onChange={(e) => handleSettingsUsernameChange(e.target.value)}
                  />
                </div>
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  Current Organization
                </label>
                <input
                  type="text"
                  className="mentor-input"
                  placeholder="e.g. Acme Corp / RT"
                  value={profileForm.organization}
                  onChange={(e) => setProfileForm({ ...profileForm, organization: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  Designation
                </label>
                <input
                  type="text"
                  className="mentor-input"
                  placeholder="Designation"
                  value={profileForm.designation}
                  onChange={(e) => setProfileForm({ ...profileForm, designation: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Headline */}
          <div className="mentor-field-group">
            <label className="mentor-field-label">
              Headline <span className="mentor-req-star">*</span>
            </label>
            <input
              type="text"
              className="mentor-input mentor-headline-input"
              placeholder="Serial Entrepreneur | Technology Evangelist | Story Teller etc..."
              value={profileForm.headline}
              onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
            />
          </div>

          {/* About You */}
          <div className="mentor-field-group">
            <label className="mentor-field-label">
              About you <span className="mentor-req-star">*</span>
            </label>
            <textarea
              className="mentor-textarea"
              rows={4}
              placeholder="Write about your key interests and past experience"
              value={profileForm.about}
              onChange={(e) => setProfileForm({ ...profileForm, about: e.target.value })}
            />
          </div>

          {/* Location Section */}
          <div className="mentor-section-container">
            <h4 className="mentor-section-cyan-title">Where are you located?</h4>
            <div className="mentor-location-grid">
              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  Country <span className="mentor-req-star">*</span>
                </label>
                <select
                  className="mentor-select"
                  value={profileForm.country}
                  onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                >
                  {COUNTRIES_LIST.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  State
                </label>
                <input
                  type="text"
                  className="mentor-input"
                  placeholder="Choose or enter state"
                  value={profileForm.state}
                  onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  City
                </label>
                <input
                  type="text"
                  className="mentor-input"
                  placeholder="Choose or enter city"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Social Links Section */}
          <div className="mentor-section-container">
            <h4 className="mentor-section-cyan-title">Social Links</h4>
            <div className="mentor-socials-grid">
              <div className="mentor-field-group">
                <label className="mentor-field-label">Website URL</label>
                <input
                  type="url"
                  className="mentor-input"
                  placeholder="Enter website URL"
                  value={profileForm.website}
                  onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">LinkedIn URL</label>
                <input
                  type="url"
                  className="mentor-input"
                  placeholder="LinkedIn Url"
                  value={profileForm.linkedin}
                  onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">X URL</label>
                <input
                  type="url"
                  className="mentor-input"
                  placeholder="X Url"
                  value={profileForm.xTwitter}
                  onChange={(e) => setProfileForm({ ...profileForm, xTwitter: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">YouTube URL</label>
                <input
                  type="url"
                  className="mentor-input"
                  placeholder="Youtube Url"
                  value={profileForm.youtube}
                  onChange={(e) => setProfileForm({ ...profileForm, youtube: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">Facebook URL</label>
                <input
                  type="url"
                  className="mentor-input"
                  placeholder="Facebook Url"
                  value={profileForm.facebook}
                  onChange={(e) => setProfileForm({ ...profileForm, facebook: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">Instagram URL</label>
                <input
                  type="url"
                  className="mentor-input"
                  placeholder="Instagram Url"
                  value={profileForm.instagram}
                  onChange={(e) => setProfileForm({ ...profileForm, instagram: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Optional Government ID / Verification Section */}
          <div className="mentor-section-container">
            <div className="mentor-gov-header">
              <h4 className="mentor-section-cyan-title">Government ID / Verification</h4>
              <span className="mentor-opt-pill">Optional</span>
            </div>
            <p className="mentor-section-desc">
              Provide optional identification numbers for verified mentor badge status and enterprise records.
            </p>
            <div className="mentor-gov-grid">
              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  Aadhaar Number <span className="mentor-opt-sub">(Optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={14}
                  className="mentor-input"
                  placeholder="Enter 12-digit Aadhaar Number (e.g. 1234 5678 9012)"
                  value={profileForm.aadhaarNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, aadhaarNumber: e.target.value })}
                />
              </div>

              <div className="mentor-field-group">
                <label className="mentor-field-label">
                  PAN Card Number <span className="mentor-opt-sub">(Optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={10}
                  className="mentor-input"
                  placeholder="Enter 10-character PAN Number (e.g. ABCDE1234F)"
                  value={profileForm.panCardNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, panCardNumber: e.target.value.toUpperCase() })}
                />
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="mentor-bottom-actions">
            <button
              type="button"
              className="mentor-save-btn"
              onClick={() => handleProfileSave(true)}
            >
              SAVE
            </button>
            <button
              type="button"
              className="mentor-next-btn"
              onClick={() => setProfileActiveTab("domain")}
            >
              NEXT STEP &rarr;
            </button>
          </div>
        </div>
      )}

      {/* ── Tab 2: Domain Expertise ── */}
      {profileActiveTab === "domain" && (
        <div className="mentor-tab-content">
          {/* Section 1: Domain Expertise */}
          <div className="mentor-section-container">
            <div className="mentor-expertise-header">
              <h3 className="mentor-section-cyan-title">Domain Expertise</h3>
              <p className="mentor-expertise-subtitle">
                I am interested in providing mentorship to startups in the following domains: <span className="mentor-req-star">*</span>
              </p>
              <div className="mentor-selection-count-badge">
                Select maximum 5 options • <strong>{(profileForm.domains || []).length}/5 selected</strong>
              </div>
            </div>

            <div className="mentor-chips-grid">
              {DOMAIN_EXPERTISE_OPTIONS.map((domain) => {
                const isSelected = (profileForm.domains || []).includes(domain);
                return (
                  <button
                    key={domain}
                    type="button"
                    className={`mentor-chip-card ${isSelected ? "selected" : ""}`}
                    onClick={() => handleDomainToggle(domain)}
                  >
                    <span className={`mentor-checkbox-box ${isSelected ? "checked" : ""}`}>
                      {isSelected && (
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                        </svg>
                      )}
                    </span>
                    <span className="mentor-chip-text">{domain}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Industry Specialisation */}
          <div className="mentor-section-container">
            <div className="mentor-expertise-header">
              <h3 className="mentor-section-cyan-title">Industry specialisation <span className="mentor-req-star">*</span></h3>
              <div className="mentor-selection-count-badge">
                Select maximum 5 options • <strong>{(profileForm.specialisations || []).length}/5 selected</strong>
              </div>
            </div>

            <div className="mentor-chips-grid">
              {INDUSTRY_SPECIALISATION_OPTIONS.map((spec) => {
                const isSelected = (profileForm.specialisations || []).includes(spec);
                return (
                  <button
                    key={spec}
                    type="button"
                    className={`mentor-chip-card ${isSelected ? "selected" : ""}`}
                    onClick={() => handleSpecialisationToggle(spec)}
                  >
                    <span className={`mentor-checkbox-box ${isSelected ? "checked" : ""}`}>
                      {isSelected && (
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                        </svg>
                      )}
                    </span>
                    <span className="mentor-chip-text">{spec}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Bar */}
          <div className="mentor-bottom-actions">
            <button
              type="button"
              className="mentor-save-btn"
              onClick={() => handleProfileSave(true)}
            >
              SAVE
            </button>
            <div className="mentor-right-actions-cluster">
              <button
                type="button"
                className="mentor-prev-btn"
                onClick={() => setProfileActiveTab("basic")}
              >
                &larr; PREVIOUS STEP
              </button>
              <button
                type="button"
                className="mentor-submit-final-btn"
                onClick={() => handleProfileSave(true)}
              >
                SUBMIT PROFILE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Password & Security Card ── */}
      <div className="profile-security-card" style={{ marginTop: 28 }}>
        <div className="security-card-copy">
          <h4>
            <span>🔒</span> Account Password &amp; Security
          </h4>
          <p>
            Officially change your account password with email verification (OTP).
          </p>
        </div>

        <button
          type="button"
          className="btn-change-password"
          onClick={() => {
            setPasswordError("");
            setPasswordSuccess("");
            setPasswordStep("request");
            setInputEmail("");
            setPasswordOtp("");
            setNewPassword("");
            setConfirmPassword("");
            setChangePasswordModalOpen(true);
          }}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Change Password
        </button>
      </div>

      <div style={{ marginTop: 18 }}>
        <h4>Install &amp; Download</h4>
        <p style={{ marginTop: 6 }}>Install as an app or download a packaged PWA.</p>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button
            type="button"
            className="settings-secondary-button"
            onClick={async () => {
              try {
                await promptInstall?.();
              } catch (e) {
                setNotice('Install prompt not available on this browser.');
              }
            }}
          >Install App</button>

          <a
            href={`${getActiveServerOrigin()}/pwa-packages/rbtchat-pwa-latest.zip`}
            className="settings-secondary-button"
            download
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >Download PWA Package (ZIP)</a>
        </div>
      </div>
      <AvatarViewer src={avatarUrl} open={viewerOpen} onClose={()=>setViewerOpen(false)} />
    </section>
  );

  const renderAccount = () => (
    <div className="settings-stack">
      <section className="settings-card">
        <div className="settings-list">
          <ActionRow
            label="Security notifications"
            description="Get warned when a login, device, or encryption change looks unusual."
            value={preferences.account.securityNotifications ? "On" : "Off"}
            onClick={() =>
              updateSection("account", (currentSection) => ({
                ...currentSection,
                securityNotifications: !currentSection.securityNotifications,
              }))
            }
          />
          <ActionRow
            label="Request account info"
            description="Prepare an export of identity and usage records."
            onClick={() =>
              setNotice("Account export request queued for preparation.")
            }
          />
          <ActionRow
            label="How to delete my account"
            description="Review the removal steps before taking permanent action."
            onClick={() =>
              setNotice("Account deletion help opened. No destructive action was taken.")
            }
          />
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-group compact">
          <h3>Recovery</h3>
          <ToggleRow
            label="Login alerts"
            description="Email a heads-up when a new device connects."
            checked={preferences.account.loginAlerts}
            onToggle={() =>
              updateSection("account", (currentSection) => ({
                ...currentSection,
                loginAlerts: !currentSection.loginAlerts,
              }))
            }
          />
          <ToggleRow
            label="Email recovery"
            description="Allow email-based recovery for locked sessions."
            checked={preferences.account.emailRecovery}
            onToggle={() =>
              updateSection("account", (currentSection) => ({
                ...currentSection,
                emailRecovery: !currentSection.emailRecovery,
              }))
            }
          />
        </div>
      </section>
    </div>
  );

  const renderPrivacy = () => (
    <section className="settings-card settings-card-large">
      <div className="settings-group compact">
        <h3>Who can see my personal info</h3>
        <SelectRow
          label="Last seen and online"
          description="Choose who can see your recent activity and presence."
          value={preferences.privacy.lastSeen}
          options={[
            "Everyone, Everyone",
            "My contacts, My contacts",
            "Nobody, Everyone",
          ]}
          onChange={(nextValue) =>
            updateSection("privacy", { lastSeen: nextValue })
          }
        />
        <SelectRow
          label="Profile picture"
          description="Control who can see the avatar used in chats and menus."
          value={preferences.privacy.profilePicture}
          options={["Everyone", "My contacts", "Nobody"]}
          onChange={(nextValue) =>
            updateSection("privacy", { profilePicture: nextValue })
          }
        />
        <SelectRow
          label="About"
          description="Choose who can see your profile bio."
          value={preferences.privacy.aboutVisibility}
          options={["Everyone", "My contacts", "Nobody"]}
          onChange={(nextValue) =>
            updateSection("privacy", { aboutVisibility: nextValue })
          }
        />
        <SelectRow
          label="Status"
          description="Decide who is included in story-style status updates."
          value={preferences.privacy.statusVisibility}
          options={[
            "Everyone",
            "My contacts",
            "462 contacts excluded",
            "Only share with selected contacts",
          ]}
          onChange={(nextValue) =>
            updateSection("privacy", { statusVisibility: nextValue })
          }
        />
        <ToggleRow
          label="Read receipts"
          description="If turned off, you will not send or receive read receipts."
          checked={preferences.privacy.readReceipts}
          onToggle={() =>
            updateSection("privacy", (currentSection) => ({
              ...currentSection,
              readReceipts: !currentSection.readReceipts,
            }))
          }
        />
        <SelectRow
          label="Default message timer"
          description="Set disappearing messages for new conversations."
          value={preferences.privacy.defaultMessageTimer}
          options={["Off", "24 hours", "7 days", "90 days"]}
          onChange={(nextValue) =>
            updateSection("privacy", { defaultMessageTimer: nextValue })
          }
        />
        <SelectRow
          label="Groups"
          description="Choose who can add you to new group chats."
          value={preferences.privacy.groups}
          options={["Everyone", "My contacts", "My contacts except..."]}
          onChange={(nextValue) => updateSection("privacy", { groups: nextValue })}
        />
        <ActionRow
          label="Blocked contacts"
          description="Review the list of accounts currently blocked."
          value={preferences.privacy.blockedContacts}
          onClick={() => setNotice("Blocked contact review opened.")}
        />
        <ToggleRow
          label="App lock"
          description="Require a password before the workspace can be reopened."
          checked={preferences.privacy.appLock}
          onToggle={() =>
            updateSection("privacy", (currentSection) => ({
              ...currentSection,
              appLock: !currentSection.appLock,
            }))
          }
        />
      </div>
    </section>
  );

  const renderChats = () => (
    <section className="settings-card settings-card-large">
      <div className="settings-group compact">
        <h3>Display</h3>
        <ActionRow
          label="Theme"
          description="Switch between light and dark modes."
          value={theme === "light" ? "Light mode" : "Dark mode"}
          onClick={() => navigateToSection("appearance")}
        />
        <SelectRow
          label="Wallpaper"
          description="Set the default background used in your conversations."
          value={preferences.chats.wallpaper}
          options={CHAT_WALLPAPERS.map((w) => w.name)}
          onChange={(nextValue) => {
            updateSection("chats", { wallpaper: nextValue });
            window.dispatchEvent(
              new CustomEvent("rbtchat-wallpaper-changed", { detail: nextValue })
            );
          }}
        />

        <div className="wallpaper-gallery-section">
          <div className="wallpaper-gallery-header">
            <span className="wallpaper-gallery-title">Choose Chat Wallpaper Theme</span>
            <span className="wallpaper-selected-label">
              Active: {getWallpaperById(preferences.chats.wallpaper).name}
            </span>
          </div>

          <div className="wallpaper-gallery-grid">
            {CHAT_WALLPAPERS.map((wp) => {
              const currentWp = getWallpaperById(preferences.chats.wallpaper);
              const isSelected = currentWp.id === wp.id;

              return (
                <button
                  key={wp.id}
                  type="button"
                  className={`wallpaper-theme-card ${isSelected ? "is-active" : ""}`}
                  onClick={() => {
                    updateSection("chats", { wallpaper: wp.name });
                    window.dispatchEvent(
                      new CustomEvent("rbtchat-wallpaper-changed", { detail: wp.name })
                    );
                  }}
                  title={wp.description}
                >
                  <div
                    className="wallpaper-theme-preview"
                    style={{ background: theme === "light" ? (wp.lightPreviewGradient || wp.previewGradient) : wp.previewGradient }}
                  >
                    {isSelected && (
                      <div className="wallpaper-theme-badge">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="wallpaper-theme-meta">
                    <span className="wallpaper-theme-name">{wp.name}</span>
                    <span className="wallpaper-theme-cat">{wp.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="settings-group compact">
        <h3>Chat settings</h3>
        <SelectRow
          label="Media upload quality"
          description="Choose how aggressively media should be compressed."
          value={preferences.chats.mediaUploadQuality}
          options={["Standard", "HD", "Original"]}
          onChange={(nextValue) =>
            updateSection("chats", { mediaUploadQuality: nextValue })
          }
        />
        <SelectRow
          label="Media auto-download"
          description="Choose when incoming media should be fetched automatically."
          value={preferences.chats.mediaAutoDownload}
          options={[
            "Wi-Fi only",
            "Wi-Fi and cellular",
            "Never auto-download",
          ]}
          onChange={(nextValue) =>
            updateSection("chats", { mediaAutoDownload: nextValue })
          }
        />
        <ToggleRow
          label="Spell check"
          description="Check spelling while you type."
          checked={preferences.chats.spellCheck}
          onToggle={() =>
            updateSection("chats", (currentSection) => ({
              ...currentSection,
              spellCheck: !currentSection.spellCheck,
            }))
          }
        />
        <ToggleRow
          label="Replace text with emoji"
          description="Transform common emoticons into emoji as you type."
          checked={preferences.chats.emojiReplacement}
          onToggle={() =>
            updateSection("chats", (currentSection) => ({
              ...currentSection,
              emojiReplacement: !currentSection.emojiReplacement,
            }))
          }
        />
        <ToggleRow
          label="Enter is send"
          description="Use the Enter key to send your message immediately."
          checked={preferences.chats.enterIsSend}
          onToggle={() =>
            updateSection("chats", (currentSection) => ({
              ...currentSection,
              enterIsSend: !currentSection.enterIsSend,
            }))
          }
        />
      </div>
    </section>
  );

  const renderAi = () => (
    <section className="settings-card settings-card-large">
      <div className="settings-group compact">
        <h3>Assistant behavior</h3>
        <SelectRow
          label="Assistant mode"
          description="Choose the balance between speed, creativity, and caution."
          value={preferences.ai.assistantMode}
          options={["Balanced", "Fast", "Precise"]}
          onChange={(nextValue) =>
            updateSection("ai", { assistantMode: nextValue })
          }
        />
        <SelectRow
          label="Tone guide"
          description="Shape the default wording used by AI-generated suggestions."
          value={preferences.ai.toneGuide}
          options={["Professional", "Warm", "Concise", "Supportive"]}
          onChange={(nextValue) => updateSection("ai", { toneGuide: nextValue })}
        />
        <ToggleRow
          label="Smart replies"
          description="Offer quick response suggestions directly in the composer."
          checked={preferences.ai.smartReplies}
          onToggle={() =>
            updateSection("ai", (currentSection) => ({
              ...currentSection,
              smartReplies: !currentSection.smartReplies,
            }))
          }
        />
        <ToggleRow
          label="Conversation summaries"
          description="Generate concise catch-up notes for long threads."
          checked={preferences.ai.summaries}
          onToggle={() =>
            updateSection("ai", (currentSection) => ({
              ...currentSection,
              summaries: !currentSection.summaries,
            }))
          }
        />
        <ToggleRow
          label="Translation help"
          description="Suggest translations for multilingual customer messages."
          checked={preferences.ai.translationHelp}
          onToggle={() =>
            updateSection("ai", (currentSection) => ({
              ...currentSection,
              translationHelp: !currentSection.translationHelp,
            }))
          }
        />
        <SelectRow
          label="Workspace memory"
          description="Limit how much recent context the assistant should use."
          value={preferences.ai.workspaceMemory}
          options={[
            "Pinned chats only",
            "Recent active chats",
            "Workspace default",
          ]}
          onChange={(nextValue) =>
            updateSection("ai", { workspaceMemory: nextValue })
          }
        />
      </div>
    </section>
  );

  const renderNotifications = () => (
    <section className="settings-card settings-card-large">
      <div className="settings-alert subtle">
        <span className="settings-alert-badge">OS</span>
        <div>
          <strong>Notification sync</strong>
          <p>
            Banner and badge settings are ready in-app and can later be paired
            with system-level desktop permissions.
          </p>
        </div>
      </div>

      <div className="settings-group compact">
        <SelectRow
          label="Show notification banner"
          description="Choose when desktop banners should appear."
          value={preferences.notifications.showBanner}
          options={["Always", "When away", "Never"]}
          onChange={(nextValue) =>
            updateSection("notifications", { showBanner: nextValue })
          }
        />
        <SelectRow
          label="Show taskbar notification badge"
          description="Control whether unread counts appear on the taskbar icon."
          value={preferences.notifications.taskbarBadge}
          options={["Always", "Unread only", "Never"]}
          onChange={(nextValue) =>
            updateSection("notifications", { taskbarBadge: nextValue })
          }
        />
        <ToggleRow
          label="Messages"
          description="Receive alerts for direct conversations."
          checked={preferences.notifications.messages}
          onToggle={() =>
            updateSection("notifications", (currentSection) => ({
              ...currentSection,
              messages: !currentSection.messages,
            }))
          }
        />
        <ToggleRow
          label="Groups"
          description="Receive alerts for shared team and customer groups."
          checked={preferences.notifications.groups}
          onToggle={() =>
            updateSection("notifications", (currentSection) => ({
              ...currentSection,
              groups: !currentSection.groups,
            }))
          }
        />
        <ToggleRow
          label="Status"
          description="Receive alerts when important status updates are posted."
          checked={preferences.notifications.status}
          onToggle={() =>
            updateSection("notifications", (currentSection) => ({
              ...currentSection,
              status: !currentSection.status,
            }))
          }
        />
        <ToggleRow
          label="Calls"
          description="Receive alerts for incoming voice and video calls."
          checked={preferences.notifications.calls}
          onToggle={() =>
            updateSection("notifications", (currentSection) => ({
              ...currentSection,
              calls: !currentSection.calls,
            }))
          }
        />
        <ToggleRow
          label="Show previews"
          description="Display message snippets inside notifications."
          checked={preferences.notifications.showPreviews}
          onToggle={() =>
            updateSection("notifications", (currentSection) => ({
              ...currentSection,
              showPreviews: !currentSection.showPreviews,
            }))
          }
        />
        <ToggleRow
          label="Play sound for outgoing messages"
          description="Play a short confirmation sound after sending."
          checked={preferences.notifications.outgoingSounds}
          onToggle={() =>
            updateSection("notifications", (currentSection) => ({
              ...currentSection,
              outgoingSounds: !currentSection.outgoingSounds,
            }))
          }
        />
      </div>
    </section>
  );

  const renderHelp = () => (
    <div className="settings-stack">
      <section className="settings-card">
        <div className="settings-list">
          <ActionRow
            label="Report a problem"
            description="Raise a support ticket for a bug, technical, account, or billing issue."
            onClick={() => onNavigate("tickets")}
          />
          <ActionRow
            label="Request a feature"
            description="Share an improvement idea for chat, settings, or AI workflows."
            onClick={() => onNavigate("tickets")}
          />
          <ActionRow
            label="View keyboard tips"
            description="See shortcuts for chat navigation, sending, and quick actions."
            onClick={() =>
              setNotice("Shortcut reference opened: Ctrl+/ for help, Enter to send, Esc to close.")
            }
          />
          <ActionRow
            label="Export diagnostics"
            description="Copy the current settings snapshot for support review."
            onClick={copyDiagnostics}
          />
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-mini-card">
          <strong>Support contact</strong>
          <p>support@rbtchat.local</p>
          <p>Diagnostics snapshot date: July 22, 2026</p>
        </div>
      </section>
    </div>
  );

  const renderAppearance = () => (
    <div className="settings-stack">
      <section className="settings-card">
        <h3>Theme</h3>
        <div className="settings-theme-grid">
          <button
            type="button"
            className={`settings-theme-card ${theme === "light" ? "active" : ""}`}
            onClick={() => {
              onThemeChange("light");
              setNotice("Light mode applied.");
            }}
          >
            <strong>Light mode</strong>
            <p>Bright surfaces and softer borders for daytime work.</p>
          </button>
          <button
            type="button"
            className={`settings-theme-card ${theme === "dark" ? "active" : ""}`}
            onClick={() => {
              onThemeChange("dark");
              setNotice("Dark mode applied.");
            }}
          >
            <strong>Dark mode</strong>
            <p>High-contrast panels with the same WhatsApp-inspired layout.</p>
          </button>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-group compact">
          <h3>Interface feel</h3>
          <SelectRow
            label="Density"
            description="Choose how roomy or compact the interface should feel."
            value={preferences.appearance.density}
            options={["Comfortable", "Compact", "Spacious"]}
            onChange={(nextValue) =>
              updateSection("appearance", { density: nextValue })
            }
          />
          <SelectRow
            label="Accent style"
            description="Set the highlight tone used across buttons and active states."
            value={preferences.appearance.accentStyle}
            options={[
              "Electric indigo",
              "Ocean blue",
              "Emerald green",
              "Sunset orange",
            ]}
            onChange={(nextValue) =>
              updateSection("appearance", { accentStyle: nextValue })
            }
          />
          <ToggleRow
            label="Interface animations"
            description="Keep subtle transitions for panels, menus, and toggles."
            checked={preferences.appearance.animations}
            onToggle={() =>
              updateSection("appearance", (currentSection) => ({
                ...currentSection,
                animations: !currentSection.animations,
              }))
            }
          />
        </div>
      </section>

      {/* Home Desktop Wallpaper Gallery & Customizer */}
      <HomeWallpaperCustomizer onNotice={setNotice} />
    </div>
  );

  const renderVideo = () => (
    <section className="settings-card settings-card-large">
      <div className="settings-group compact">
        <SelectRow
          label="Camera"
          description="Choose the default camera used during video calls."
          value={preferences.video.camera}
          options={[
            "Default camera",
            "External USB camera",
            "Virtual camera",
          ]}
          onChange={(nextValue) =>
            updateSection("video", { camera: nextValue })
          }
        />
        <SelectRow
          label="Microphone"
          description="Choose the microphone used for voice capture."
          value={preferences.video.microphone}
          options={[
            "Default microphone",
            "Headset microphone",
            "Conference microphone",
          ]}
          onChange={(nextValue) =>
            updateSection("video", { microphone: nextValue })
          }
        />
        <SelectRow
          label="Speakers"
          description="Choose where call audio should be played back."
          value={preferences.video.speakers}
          options={[
            "Default speakers",
            "Bluetooth headset",
            "Monitor speakers",
          ]}
          onChange={(nextValue) =>
            updateSection("video", { speakers: nextValue })
          }
        />
      </div>
    </section>
  );

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLogoUploadError("Please select a valid image file (PNG, JPG, SVG, WEBP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setLogoUploadError("Image size must be under 5MB.");
      return;
    }

    setLogoUploadError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      setCustomLogoUrl(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyBranding = () => {
    saveBranding({
      logoUrl: customLogoUrl.trim() || "/logo.png",
      appName: customAppName.trim() || "RBTChat",
      tagline: customTagline.trim() || "Administrator Workspace",
    });
    setNotice("Brand logo and workspace settings saved successfully!");
  };

  const handleResetBranding = () => {
    resetBranding();
    setCustomLogoUrl("/logo.png");
    setCustomAppName("RBTChat");
    setCustomTagline("Administrator Workspace");
    setNotice("Branding reset to default RBTChat logo.");
  };

  const renderLogoCustomizer = () => (
    <div className="logo-customizer-grid">
      <section className="settings-card settings-card-large">
        <div className="logo-admin-banner">
          <span className="logo-admin-badge">👑</span>
          <div>
            <strong>White-Label & Logo Customizer (Admin Only)</strong>
            <p>
              Replace the brand logo and workspace name for your organization or third-party client. Changes update live across the sidebar, header, and chat screens.
            </p>
          </div>
        </div>

        <div className="settings-group">
          <h3>Brand Identity</h3>
          <div className="form-field" style={{ marginBottom: 14 }}>
            <label>Application / Workspace Name</label>
            <input
              type="text"
              placeholder="e.g. RBTChat, Acme Workspace"
              value={customAppName}
              onChange={(e) => setCustomAppName(e.target.value)}
            />
            <small style={{ color: "var(--app-text-muted)", fontSize: 12 }}>
              Displayed on top headers, sidebar branding, and chat welcome screens.
            </small>
          </div>

          <div className="form-field" style={{ marginBottom: 14 }}>
            <label>Workspace Subtitle / Tagline</label>
            <input
              type="text"
              placeholder="e.g. Administrator Workspace"
              value={customTagline}
              onChange={(e) => setCustomTagline(e.target.value)}
            />
          </div>
        </div>

        <div className="settings-group">
          <h3>Upload Custom Logo</h3>
          <input
            type="file"
            ref={logoFileInputRef}
            style={{ display: "none" }}
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            onChange={handleLogoFileChange}
          />

          <div
            className="logo-upload-dropzone"
            onClick={() => logoFileInputRef.current?.click()}
          >
            <svg className="logo-upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <strong>Click to upload custom logo file</strong>
            <p>Supports PNG, JPG, SVG, WEBP up to 5MB</p>
          </div>

          {logoUploadError && (
            <div className="modal-error-alert">{logoUploadError}</div>
          )}

          <div className="form-field">
            <label>Or enter image / SVG data URL</label>
            <input
              type="text"
              placeholder="https://example.com/logo.png"
              value={customLogoUrl}
              onChange={(e) => {
                setCustomLogoUrl(e.target.value);
                setLogoUploadError("");
              }}
            />
          </div>
        </div>

        <div className="settings-group">
          <h3>Preset Brand Logos</h3>
          <div className="logo-presets-grid">
            {PRESET_LOGOS.map((p) => {
              const isSelected = customLogoUrl === p.url;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`logo-preset-card ${isSelected ? "is-active" : ""}`}
                  onClick={() => {
                    setCustomLogoUrl(p.url);
                    setLogoUploadError("");
                  }}
                  title={p.description}
                >
                  <img src={p.url} alt={p.name} className="logo-preset-img" />
                  <span className="logo-preset-name">{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="logo-actions-bar">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleResetBranding}
          >
            Reset to Default
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleApplyBranding}
          >
            💾 Save & Apply Logo
          </button>
        </div>
      </section>

      <aside className="settings-card">
        <h3>Live Placement Preview</h3>
        <p style={{ fontSize: 13, color: "var(--app-text-muted)", marginTop: 0 }}>
          Preview of how your brand logo will look to users:
        </p>

        <div className="logo-preview-card">
          <div className="preview-block">
            <span className="preview-label">Sidebar Header</span>
            <div className="preview-sidebar-mockup">
              <div className="preview-brand-mark">
                <img src={customLogoUrl || "/logo.png"} alt="Preview" />
              </div>
              <div className="preview-brand-text">
                <strong>{customAppName || "RBTChat"}</strong>
                <span>{customTagline || "Administrator Workspace"}</span>
              </div>
            </div>
          </div>

          <div className="preview-block">
            <span className="preview-label">Chat Welcome Screen</span>
            <div className="preview-welcome-mockup">
              <div className="preview-welcome-logo">
                <img src={customLogoUrl || "/logo.png"} alt="Preview" />
              </div>
              <h4>{customAppName || "RBTChat"}</h4>
              <p>Select a person to begin chatting.</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );

  const renderContent = () => {
    switch (section) {
      case "profile":
        return renderProfile();
      case "account":
        return renderAccount();
      case "privacy":
        return renderPrivacy();
      case "chats":
        return renderChats();
      case "ai":
        return renderAi();
      case "notifications":
        return renderNotifications();
      case "help":
        return renderHelp();
      case "appearance":
        return renderAppearance();
      case "video":
        return renderVideo();
      case "logoCustomizer":
        return isAdmin ? renderLogoCustomizer() : renderGeneral();
      default:
        return renderGeneral();
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-shell">
        <SectionHeader
          title={sectionMeta[section]?.title || sectionMeta.general.title}
          description={
            sectionMeta[section]?.description || sectionMeta.general.description
          }
          onBack={goBack}
        />

        {notice ? <div className="settings-notice">{notice}</div> : null}

        {renderContent()}

        {/* ── CHANGE PASSWORD MODAL ─────────────────────────────────────── */}
        {changePasswordModalOpen && (
          <div
            className="user-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget && !passwordLoading) {
                setChangePasswordModalOpen(false);
              }
            }}
          >
            <div className="user-modal" role="dialog" aria-modal="true">
              <div className="user-modal-header">
                <h3>Change Account Password</h3>
                <button
                  type="button"
                  className="user-modal-close"
                  onClick={() => setChangePasswordModalOpen(false)}
                  disabled={passwordLoading}
                >
                  ✕
                </button>
              </div>

              {passwordSuccess && (
                <div className="modal-success-alert">
                  ✨ {passwordSuccess}
                </div>
              )}

              {passwordError && (
                <div className="modal-error-alert">{passwordError}</div>
              )}

              {passwordStep === "request" ? (
                <div className="user-modal-form">
                  <p style={{ color: "var(--app-text-secondary)", fontSize: 14, margin: "0 0 12px" }}>
                    To officially change your password, enter your registered account email ID to receive a 6-digit verification code.
                  </p>

                  <div className="form-field">
                    <label>Registered Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="Enter your registered email ID"
                      value={inputEmail}
                      onChange={(e) => {
                        setInputEmail(e.target.value);
                        setPasswordError("");
                      }}
                      autoFocus
                    />
                    <small style={{ color: "var(--app-text-muted)", fontSize: 12 }}>
                      A 6-digit verification code will be sent to this email address.
                    </small>
                  </div>

                  <div className="user-modal-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setChangePasswordModalOpen(false)}
                      disabled={passwordLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleSendPasswordOtp}
                      disabled={passwordLoading}
                    >
                      {passwordLoading ? "Sending OTP..." : "Send Verification Code"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleVerifyAndUpdatePassword} className="user-modal-form">
                  {otpSentNotice && (
                    <div className="password-otp-badge">
                      <span>📩</span>
                      <span>{otpSentNotice}</span>
                    </div>
                  )}

                  <div className="form-field">
                    <label>Enter 6-Digit OTP Code *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      className="otp-code-input"
                      placeholder="• • • • • •"
                      value={passwordOtp}
                      onChange={(e) => setPasswordOtp(e.target.value.replace(/\D/g, ""))}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                      <small>Check your inbox/spam folder for the code.</small>
                      <button
                        type="button"
                        style={{
                          background: "none",
                          border: "none",
                          color: resendCooldown > 0 ? "var(--app-text-muted)" : "#8b5cf6",
                          cursor: resendCooldown > 0 ? "default" : "pointer",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                        onClick={handleSendPasswordOtp}
                        disabled={resendCooldown > 0 || passwordLoading}
                      >
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}
                      </button>
                    </div>
                  </div>

                  <div className="form-field">
                    <label>New Password *</label>
                    <div className="password-input-wrap">
                      <input
                        type={showPasswordText ? "text" : "password"}
                        required
                        placeholder="Minimum 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowPasswordText(!showPasswordText)}
                        title={showPasswordText ? "Hide password" : "Show password"}
                      >
                        {showPasswordText ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Confirm New Password *</label>
                    <input
                      type={showPasswordText ? "text" : "password"}
                      required
                      placeholder="Re-enter your new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>

                  <div className="user-modal-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setPasswordStep("request")}
                      disabled={passwordLoading}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={passwordLoading}
                    >
                      {passwordLoading ? "Updating..." : "Confirm & Change Password"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Settings;
