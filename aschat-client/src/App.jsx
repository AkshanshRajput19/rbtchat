import Settings from "./components/Settings";
import AI from "./components/AI";
import FrontEnd from "./components/FrontEnd";
import { useEffect, useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import PublicLanding from "./components/PublicLanding";
import Chat from "./components/Chat";
import AdminDashboard from "./components/Dashboard";
import UserDashboard from "./components/UserDashboard";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import SubscriptionManagement from "./components/SubscriptionManagement";
import Tools from "./components/Tools";
import Users from "./components/Users";
import RoleGuard from "./components/RoleGuard";
import SupportTickets from "./components/SupportTickets";
import KnowledgeVideos from "./components/KnowledgeVideos";
import EventsWorkshops from "./components/EventsWorkshops";
import IndustryNews from "./components/IndustryNews";
import LiveSessionsQueue from "./components/LiveSessionsQueue";
import ApprovalCenter from "./components/ApprovalCenter";
import ApprovalHub from "./components/ApprovalHub";
import Wallet from "./components/Wallet";
import Referral from "./components/Referral";
import NotificationHub from "./components/NotificationHub";
import AiConfiguration from "./components/AiConfiguration";
import BusinessBoosterKit from "./components/BusinessBoosterKit";
import PlatformAnalytics from "./components/PlatformAnalytics";
import SecurityAudit from "./components/SecurityAudit";
import SnapRB from "./components/SnapRB";
import { RoleProvider } from "./context/RoleContext";
import { ToastProvider } from "./context/ToastContext";
import { UNAUTHORIZED_EVENT } from "./api";
import { getSettingsSection, isSettingsLikePage } from "./components/settingsSections";
import { connectSocket, disconnectSocket } from "./socket";
import "./components/DashboardLayout.css";
import usePWAInstall from './hooks/usePWAInstall';
import FloatingPWAInstallBanner from "./components/FloatingPWAInstallBanner";

const THEME_STORAGE_KEY = "rbtchatTheme";
const SUBSCRIPTION_PAGES = new Set([
  "subscription",
  "allSubscriptions",
  "pendingRequests",
  "plans",
  "addPlan",
  "pwaSettings",
  "paymentHistory",
  "customDomain",
]);

// Roles that can access the admin dashboard
const ADMIN_ROLES = new Set(["admin", "manager"]);

const getInitialTheme = () => {
  if (typeof window === "undefined") {
    return "dark";
  }
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
};

/**
 * Returns the correct default landing page after login.
 * All users and admins land directly on the immersive Home screen.
 */
function getDefaultPage() {
  return "home";
}

function App() {
  const [publicView, setPublicView] = useState("landing");
  const [loginEmail, setLoginEmail] = useState("");
  const [activePage, setActivePage] = useState("home");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rbtchatSession"));
    } catch {
      return null;
    }
  });
  const [socket, setSocket] = useState(null);
  const [lastNonSettingsPage, setLastNonSettingsPage] = useState("chats");
  const { promptInstall, deferredPrompt } = usePWAInstall();


  const settingsSection = getSettingsSection(activePage);
  const isSubscriptionPage = SUBSCRIPTION_PAGES.has(activePage);

  const resetSessionState = () => {
    localStorage.removeItem("rbtchatSession");
    setSession(null);
    setPublicView("landing");
    setActivePage("home");
    setIsSidebarOpen(false);
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (!isSettingsLikePage(activePage)) {
      setLastNonSettingsPage(activePage);
    }
  }, [activePage]);

  useEffect(() => {
    if (!session) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [publicView, session]);

  useEffect(() => {
    if (!session?.token) {
      disconnectSocket();
      setSocket(null);
      return undefined;
    }

    const activeSocket = connectSocket(session.token);
    setSocket(activeSocket);

    return () => {
      disconnectSocket();
    };
  }, [session?.token]);

  useEffect(() => {
    const handleUnauthorized = () => {
      disconnectSocket();
      setSocket(null);
      resetSessionState();
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  const handleNavigate = (nextPage) => {
    setActivePage(nextPage);
    if (nextPage === "home") {
      setIsSidebarOpen(false);
    } else if (window.innerWidth > 900) {
      setIsSidebarOpen(true);
    } else {
      setIsSidebarOpen(false);
    }
  };

  const handleAuth = (authData) => {
    const nextSession = {
      token: authData.token,
      user: authData.user,
    };

    localStorage.setItem("rbtchatSession", JSON.stringify(nextSession));
    setSession(nextSession);

    // Direct all users & admins to the Home screen on login
    handleNavigate("home");
  };

  const handleLogout = () => {
    disconnectSocket();
    setSocket(null);
    resetSessionState();
  };

  const handleProfileUpdate = (userUpdates) => {
    setSession((currentSession) => {
      if (!currentSession) {
        return currentSession;
      }

      const nextSession = {
        ...currentSession,
        user: {
          ...currentSession.user,
          ...userUpdates,
        },
      };

      localStorage.setItem("rbtchatSession", JSON.stringify(nextSession));
      return nextSession;
    });
  };

  // ── Authenticated shell ────────────────────────────────────────────────────
  if (session) {
    const userRole = session.user?.role || "user";
    const isAdminRole = ADMIN_ROLES.has(userRole);
    const isApproved = isAdminRole || session.user?.approvalStatus === "approved";

    if (!isApproved) {
      return (
        <ToastProvider>
          <ApprovalCenter
            currentUser={session.user}
            onLogout={handleLogout}
            onApproved={(updatedUser) => {
              handleProfileUpdate({ ...updatedUser, approvalStatus: "approved" });
              handleNavigate("home");
            }}
            theme={theme}
            onThemeChange={setTheme}
          />
        </ToastProvider>
      );
    }

    return (
      <ToastProvider>
        <RoleProvider currentUser={session.user}>
          <div className="dashboard-shell">
            <Sidebar
              activePage={activePage}
              isOpen={isSidebarOpen}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
              onClose={() => setIsSidebarOpen(false)}
            />

            <div className="dashboard-main">
              <Header
                currentUser={session.user}
                page={activePage}
                isSidebarOpen={isSidebarOpen}
                onMenuClick={() => setIsSidebarOpen((isOpen) => !isOpen)}
                theme={theme}
                onThemeChange={setTheme}
                onNavigate={handleNavigate}
                onLogout={handleLogout}
                deferredPrompt={deferredPrompt}
                promptInstall={promptInstall}
              />

              <div className={`dashboard-content ${activePage === "home" ? "dashboard-content-home" : ""}`}>
                {activePage === "home" ? (
                  <SnapRB
                    currentUser={session.user}
                    onOpenChats={() => handleNavigate("chats")}
                    onNavigate={handleNavigate}
                    onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
                    isSidebarOpen={isSidebarOpen}
                  />
                ) : activePage === "dashboard" ? (
                  // Admin/manager → Business dashboard; regular user → personal dashboard
                  isAdminRole ? (
                    <AdminDashboard
                      currentUser={session.user}
                      onOpenChats={() => setActivePage("chats")}
                    />
                  ) : (
                    <UserDashboard
                      currentUser={session.user}
                      onOpenChats={() => setActivePage("chats")}
                      onNavigate={setActivePage}
                    />
                  )
                ) : activePage === "approval-hub" ? (
                  // Admin/manager only Approval Hub
                  <RoleGuard minRole="manager">
                    <ApprovalHub currentUser={session.user} />
                  </RoleGuard>
                ) : activePage === "users" ? (
                  // Only admins/managers can view the user list
                  <RoleGuard minRole="manager">
                    <Users currentUser={session.user} />
                  </RoleGuard>
                ) : activePage === "ai" ? (
                  <AI currentUser={session.user} />
                ) : activePage === "tools" ? (
                  // Admin/manager only
                  <RoleGuard minRole="manager">
                    <Tools currentUser={session.user} onNavigate={setActivePage} />
                  </RoleGuard>
                ) : activePage === "frontend" ? (
                  // Admin only
                  <RoleGuard minRole="admin">
                    <FrontEnd />
                  </RoleGuard>
                ) : isSubscriptionPage ? (
                  // Admin/manager only
                  <RoleGuard minRole="manager">
                    <SubscriptionManagement
                      currentUser={session.user}
                      activePage={activePage}
                      onNavigate={setActivePage}
                    />
                  </RoleGuard>
                ) : activePage === "videos" ? (
                  <KnowledgeVideos
                    currentUser={session.user}
                    onOpenChats={() => setActivePage("chats")}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "events" ? (
                  <EventsWorkshops
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "news" ? (
                  <IndustryNews
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "live-sessions" ? (
                  <LiveSessionsQueue
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "wallet" ? (
                  <Wallet
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "refer" ? (
                  <Referral
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "notifications-hub" || activePage === "notification-hub" ? (
                  <NotificationHub
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "ai-config" ? (
                  <RoleGuard minRole="manager">
                    <AiConfiguration
                      currentUser={session.user}
                      onNavigate={setActivePage}
                    />
                  </RoleGuard>
                ) : activePage === "business-booster" ? (
                  <BusinessBoosterKit
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "platform-analytics" ? (
                  <PlatformAnalytics
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "security-audit" ? (
                  <SecurityAudit
                    currentUser={session.user}
                    onNavigate={setActivePage}
                  />
                ) : activePage === "tickets" ? (
                  // Every authenticated role can raise a support ticket
                  <SupportTickets currentUser={session.user} />
                ) : settingsSection ? (
                  <Settings
                    currentUser={session.user}
                    section={settingsSection}
                    returnPage={lastNonSettingsPage}
                    theme={theme}
                    onThemeChange={setTheme}
                    onNavigate={setActivePage}
                    onLogout={handleLogout}
                    onProfileSave={handleProfileUpdate}
                  />
                ) : (
                  <Chat
                    currentUser={session.user}
                    socket={socket}
                    onNavigate={setActivePage}
                  />
                )}
              </div>
            </div>
          </div>
        </RoleProvider>
      </ToastProvider>
    );
  }

  // ── Public (unauthenticated) shell ─────────────────────────────────────────
  const openLogin = (email = "") => {
    setLoginEmail(email);
    setPublicView("login");
  };

  const setShowLogin = (shouldShowLogin, email) => {
    if (shouldShowLogin) {
      openLogin(email);
      return;
    }

    setLoginEmail("");
    setPublicView("register");
  };

  if (publicView === "landing") {
    return (
      <ToastProvider>
        <PublicLanding
          onLogin={() => openLogin()}
          onRegister={() => setPublicView("register")}
          theme={theme}
          onThemeChange={setTheme}
        />
        <FloatingPWAInstallBanner />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      {publicView === "login" ? (
        <Login
          setShowLogin={setShowLogin}
          onAuth={handleAuth}
          onReturnHome={() => setPublicView("landing")}
          initialEmail={loginEmail}
          theme={theme}
          onThemeChange={setTheme}
        />
      ) : (
        <Register
          setShowLogin={setShowLogin}
          onReturnHome={() => setPublicView("landing")}
          theme={theme}
          onThemeChange={setTheme}
        />
      )}
      <FloatingPWAInstallBanner />
    </ToastProvider>
  );
}

export default App;
