import { useEffect, useState } from "react";
import { useRole } from "../context/RoleContext";
import api from "../api";
import DynamicHomeWallpaper from "./DynamicHomeWallpaper";

function UserDashboard({ currentUser, onOpenChats, onNavigate }) {
  const { userRole } = useRole();
  const [recentChats, setRecentChats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ messages: 0, contacts: 0, aiReplies: 0 });

  useEffect(() => {
    let isMounted = true;

    const fetchUserData = async () => {
      setIsLoading(true);
      try {
        const [usersRes, groupsRes] = await Promise.all([
          api.get("/users").catch(() => ({ data: [] })),
          api.get("/groups").catch(() => ({ data: { groups: [] } })),
        ]);

        const rawUsers = usersRes.data || [];
        const otherUsers = Array.isArray(rawUsers)
          ? rawUsers.filter((u) => u._id !== currentUser?.id && u._id !== currentUser?._id)
          : [];
        const groups = groupsRes.data?.groups || [];

        // Build list of real contacts / recent chats
        const realConversations = [];

        groups.forEach((g) => {
          realConversations.push({
            id: `grp_${g._id}`,
            name: g.name,
            preview: `${g.members?.length || 0} members in group`,
            time: "Group",
            unread: 0,
            isGroup: true,
          });
        });

        otherUsers.forEach((u) => {
          realConversations.push({
            id: `usr_${u._id}`,
            name: u.name,
            preview: u.email,
            time: u.role || "Member",
            unread: 0,
            isGroup: false,
          });
        });

        if (isMounted) {
          setStats({
            messages: 0,
            contacts: otherUsers.length,
            aiReplies: 0,
          });
          setRecentChats(realConversations.slice(0, 6));
        }
      } catch (err) {
        console.error("Error fetching user dashboard data:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchUserData();

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const roleBadgeLabel = {
    user: "Member",
    viewer: "Viewer",
    manager: "Manager",
  }[userRole] ?? "Member";

  const quickActions = [
    {
      id: "chats",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-3.9-.9L3 21l1.9-5.2A8.5 8.5 0 1 1 21 11.5Z" />
        </svg>
      ),
      label: "Open Chats",
      desc: "Continue your conversations",
      action: () => onOpenChats?.(),
      accent: "#4f46e5",
    },
    {
      id: "ai",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.5 3.5L17 8l-3.5 1.5L12 13l-1.5-3.5L7 8l3.5-1.5L12 3z" />
          <path d="M5 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" />
        </svg>
      ),
      label: "AI Assistant",
      desc: "Smart replies, summaries & more",
      action: () => onNavigate?.("ai"),
      accent: "#7c3aed",
    },
    {
      id: "settings",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 8.6 15a1.65 1.65 0 0 0-1.82-.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 15 8.6a1.65 1.65 0 0 0 1.82.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9z" />
        </svg>
      ),
      label: "Settings",
      desc: "Manage your profile & preferences",
      action: () => onNavigate?.("settings"),
      accent: "#0891b2",
    },
  ];

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loading-spinner" />
        <h2>Loading your workspace…</h2>
      </div>
    );
  }

  return (
    <div className="user-dashboard-wrapper">
      <DynamicHomeWallpaper />

      <div className="user-dashboard">
        {/* Welcome Banner */}
        <div className="user-dashboard-welcome">
          <div className="user-dashboard-welcome-text">
            <span className="user-dashboard-greeting">{greeting},</span>
            <h1 className="user-dashboard-name">{currentUser.name} 👋</h1>
            <p className="user-dashboard-sub">
              Here&apos;s what&apos;s happening in your workspace today.
            </p>
          </div>
          <div className="user-dashboard-badge">
            <span className="user-role-pill">{roleBadgeLabel}</span>
          </div>
        </div>

        {/* Personal Stats */}
        <div className="user-dashboard-stats">
          <div className="user-stat-card">
            <div className="user-stat-value">{stats.messages}</div>
            <div className="user-stat-label">Messages Sent</div>
          </div>
          <div className="user-stat-card">
            <div className="user-stat-value">{stats.contacts}</div>
            <div className="user-stat-label">Contacts</div>
          </div>
          <div className="user-stat-card">
            <div className="user-stat-value">{stats.aiReplies}</div>
            <div className="user-stat-label">AI Replies Used</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="user-dashboard-section">
          <h2 className="user-dashboard-section-title">Quick Actions</h2>
          <div className="user-quick-actions">
            {quickActions.map((action) => (
              <button
                key={action.id}
                type="button"
                className="user-quick-action-card"
                onClick={action.action}
                style={{ "--action-accent": action.accent }}
              >
                <div className="user-quick-action-icon">{action.icon}</div>
                <div className="user-quick-action-text">
                  <strong>{action.label}</strong>
                  <span>{action.desc}</span>
                </div>
                <svg className="user-quick-action-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Conversations */}
        <div className="user-dashboard-columns">
          <div className="user-dashboard-section user-dashboard-col">
            <h2 className="user-dashboard-section-title">Available Conversations</h2>
            <div className="user-recent-chats">
              {recentChats.length === 0 ? (
                <p style={{ color: "var(--app-text-muted)", fontSize: 13, padding: "16px" }}>
                  No active conversations yet. Click &quot;Open Chats&quot; to start chatting.
                </p>
              ) : (
                recentChats.map((chat) => {
                  const initials = chat.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      className="user-chat-row"
                      onClick={() => onOpenChats?.()}
                    >
                      <div className="user-chat-avatar">{initials}</div>
                      <div className="user-chat-info">
                        <div className="user-chat-header">
                          <strong>{chat.name}</strong>
                          <span className="user-chat-time">{chat.time}</span>
                        </div>
                        <p className="user-chat-preview">{chat.preview}</p>
                      </div>
                      {chat.unread > 0 && (
                        <span className="user-chat-unread">{chat.unread}</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
            <button
              type="button"
              className="user-dashboard-view-all"
              onClick={() => onOpenChats?.()}
            >
              View all chats →
            </button>
          </div>

          {/* Account Status */}
          <div className="user-dashboard-section user-dashboard-col">
            <h2 className="user-dashboard-section-title">Account &amp; Workspace</h2>
            <div className="user-account-status">
              <div className="user-account-status-header">
                <strong>Account Status</strong>
                <span className="user-plan-badge">
                  {currentUser.tenantId === "default" ? "Standard Plan" : "Active"}
                </span>
              </div>
              <p className="user-account-tenant">
                Workspace ID: <code>{currentUser.tenantId || "default"}</code>
              </p>
              <p className="user-account-tenant">
                Role: <code>{currentUser.role || "user"}</code>
              </p>
              <button
                type="button"
                className="user-upgrade-btn"
                onClick={() => onNavigate?.("settings")}
              >
                Manage Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
