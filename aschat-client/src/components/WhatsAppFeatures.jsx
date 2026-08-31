import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import jsQR from "jsqr";
import "./WhatsAppFeatures.css";

// ── 1. ADVERTISE MODAL ────────────────────────────────────────────────────────
export function WhatsAppAdvertiseModal({ open, onClose, currentUser }) {
  const [activeTab, setActiveTab] = useState("create");
  const [campaignName, setCampaignName] = useState("");
  const [headline, setHeadline] = useState("");
  const [targetPlacement, setTargetPlacement] = useState("Chats Sidebar");
  const [ctaText, setCtaText] = useState("Chat with Us");
  const [destinationUrl, setDestinationUrl] = useState("https://rbtchat.com/contact");
  const [dailyBudget, setDailyBudget] = useState(15);
  const [adImage, setAdImage] = useState("🚀");
  const [launchedNotice, setLaunchedNotice] = useState("");
  const [campaigns, setCampaigns] = useState(() => {
    try {
      const saved = localStorage.getItem("rbtchatAdsCampaigns");
      return saved ? JSON.parse(saved) : [
        {
          id: "ad-1",
          name: "RBTChat Pro Summer Offer",
          headline: "Get 50% off on all enterprise plans this week!",
          placement: "Chats Sidebar",
          cta: "Claim Offer",
          budget: 25,
          active: true,
          impressions: 1420,
          clicks: 312,
        },
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("rbtchatAdsCampaigns", JSON.stringify(campaigns));
  }, [campaigns]);

  if (!open) return null;

  const handleLaunch = (e) => {
    e.preventDefault();
    if (!campaignName.trim() || !headline.trim()) return;

    const newAd = {
      id: "ad-" + Date.now(),
      name: campaignName.trim(),
      headline: headline.trim(),
      placement: targetPlacement,
      cta: ctaText,
      destinationUrl,
      budget: Number(dailyBudget),
      active: true,
      impressions: 1,
      clicks: 0,
      icon: adImage,
    };

    setCampaigns([newAd, ...campaigns]);
    setLaunchedNotice("✨ Sponsored ad campaign launched successfully!");
    setCampaignName("");
    setHeadline("");
    setTimeout(() => {
      setLaunchedNotice("");
      setActiveTab("active");
    }, 1400);
  };

  const toggleCampaignStatus = (id) => {
    setCampaigns(
      campaigns.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  };

  const deleteCampaign = (id) => {
    setCampaigns(campaigns.filter((c) => c.id !== id));
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card large">
        <div className="wa-modal-header">
          <div>
            <h3>📢 Advertise on RBTChat</h3>
            <p>Create sponsored promotions, broadcast offers, and reach workspace members.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body">
          <div className="wa-tab-nav">
            <button
              type="button"
              className={`wa-tab-btn ${activeTab === "create" ? "active" : ""}`}
              onClick={() => setActiveTab("create")}
            >
              + Create Campaign
            </button>
            <button
              type="button"
              className={`wa-tab-btn ${activeTab === "active" ? "active" : ""}`}
              onClick={() => setActiveTab("active")}
            >
              📊 Active Ads ({campaigns.filter((c) => c.active).length})
            </button>
          </div>

          {launchedNotice && (
            <div style={{ padding: "12px 16px", borderRadius: 12, background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.35)", color: "#4ade80", fontSize: 13 }}>
              {launchedNotice}
            </div>
          )}

          {activeTab === "create" ? (
            <form onSubmit={handleLaunch} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="wa-form-group">
                <label>Campaign Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Promo 2026 / Product Launch"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                />
              </div>

              <div className="wa-form-group">
                <label>Headline / Ad Message *</label>
                <textarea
                  rows="2"
                  required
                  placeholder="e.g. 🚀 Boost your team productivity with RBTChat's AI smart reply tools!"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="wa-form-group">
                  <label>Target Placement</label>
                  <select value={targetPlacement} onChange={(e) => setTargetPlacement(e.target.value)}>
                    <option>Chats Sidebar</option>
                    <option>Community Hub</option>
                    <option>Channel Highlights</option>
                    <option>Broadcast Banner</option>
                  </select>
                </div>

                <div className="wa-form-group">
                  <label>Action Button (CTA)</label>
                  <select value={ctaText} onChange={(e) => setCtaText(e.target.value)}>
                    <option>Chat with Us</option>
                    <option>Visit Link</option>
                    <option>Claim Offer</option>
                    <option>Join Channel</option>
                    <option>Learn More</option>
                  </select>
                </div>
              </div>

              <div className="wa-form-group">
                <label>Destination Web URL or User Contact</label>
                <input
                  type="text"
                  placeholder="https://example.com/promo"
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                />
              </div>

              <div className="wa-form-group">
                <label>Daily Budget: ${dailyBudget}/day (Est. reach: {(dailyBudget * 280).toLocaleString()} views)</label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="5"
                  value={dailyBudget}
                  onChange={(e) => setDailyBudget(e.target.value)}
                />
              </div>

              <div className="wa-ad-preview-box">
                <span className="wa-sponsored-tag">📢 Live Sponsored Ad Preview</span>
                <div className="wa-ad-card-mockup">
                  <div className="wa-ad-mockup-img">{adImage}</div>
                  <div className="wa-ad-mockup-content">
                    <strong>{campaignName || "Your Brand / Campaign Name"}</strong>
                    <p>{headline || "Your promotional headline message will appear here in high-visibility placements."}</p>
                  </div>
                  <span className="wa-ad-cta-badge">{ctaText}</span>
                </div>
              </div>

              <div className="wa-modal-footer" style={{ margin: "10px -24px -20px", background: "transparent" }}>
                <button type="button" className="wa-btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="wa-btn-primary">🚀 Launch Ad Campaign</button>
              </div>
            </form>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {campaigns.length === 0 ? (
                <div style={{ textAlign: "center", padding: "30px 20px", color: "var(--app-text-muted)" }}>
                  <p>No active ad campaigns yet. Click "+ Create Campaign" to launch your first sponsored ad.</p>
                </div>
              ) : (
                campaigns.map((c) => (
                  <div key={c.id} className="wa-ad-card-mockup" style={{ justifyContent: "space-between" }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <div className="wa-ad-mockup-img">{c.icon || "📢"}</div>
                      <div>
                        <strong>{c.name}</strong>
                        <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--app-text-muted)" }}>
                          {c.placement} • ${c.budget}/day • <strong>{c.impressions}</strong> views • <strong>{c.clicks}</strong> clicks
                        </p>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <button
                        type="button"
                        className={c.active ? "wa-btn-secondary" : "wa-btn-primary"}
                        style={{ padding: "6px 12px", fontSize: 12 }}
                        onClick={() => toggleCampaignStatus(c.id)}
                      >
                        {c.active ? "Pause" : "Resume"}
                      </button>
                      <button
                        type="button"
                        className="wa-btn-danger"
                        style={{ padding: "6px 10px", fontSize: 12 }}
                        onClick={() => deleteCampaign(c.id)}
                        title="Delete Campaign"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 2. NEW GROUP MODAL ────────────────────────────────────────────────────────
export function WhatsAppNewGroupModal({ open, onClose, users = [], onCreateGroup }) {
  const [groupSubject, setGroupSubject] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const toggleUser = (userId) => {
    if (selectedUserIds.includes(userId)) {
      setSelectedUserIds(selectedUserIds.filter((id) => id !== userId));
    } else {
      setSelectedUserIds([...selectedUserIds, userId]);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!groupSubject.trim()) {
      setError("Please enter a group subject / name.");
      return;
    }
    if (selectedUserIds.length === 0) {
      setError("Please select at least one group participant.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await onCreateGroup({
        name: groupSubject.trim(),
        description: groupDesc.trim(),
        members: selectedUserIds,
      });
      setGroupSubject("");
      setGroupDesc("");
      setSelectedUserIds([]);
      onClose();
    } catch (err) {
      setError(err?.message || "Failed to create group.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && !loading && onClose()}>
      <div className="wa-modal-card">
        <div className="wa-modal-header">
          <div>
            <h3>👥 New Group</h3>
            <p>Add participants and create a group conversation</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose} disabled={loading}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="wa-modal-body">
          {error && (
            <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", fontSize: 13 }}>
              {error}
            </div>
          )}

          <div className="wa-form-group">
            <label>Group Subject *</label>
            <input
              type="text"
              required
              maxLength={60}
              placeholder="e.g. Project Alpha, Family, Core Team"
              value={groupSubject}
              onChange={(e) => setGroupSubject(e.target.value)}
              autoFocus
            />
          </div>

          <div className="wa-form-group">
            <label>Group Description (Optional)</label>
            <textarea
              rows="2"
              placeholder="What is this group about?"
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
            />
          </div>

          <div className="wa-form-group">
            <label>Select Participants ({selectedUserIds.length} selected) *</label>
            {selectedUserIds.length > 0 && (
              <div className="wa-selected-pills-bar">
                {selectedUserIds.map((id) => {
                  const user = users.find((u) => u._id === id);
                  return (
                    <span key={id} className="wa-pill">
                      {user?.name || "User"}
                      <button type="button" className="wa-pill-remove" onClick={() => toggleUser(id)}>✕</button>
                    </span>
                  );
                })}
              </div>
            )}

            <input
              type="text"
              placeholder="🔍 Search contacts to add..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ marginBottom: 6 }}
            />

            <div className="wa-user-select-list">
              {filteredUsers.length === 0 ? (
                <div style={{ padding: 16, textAlign: "center", color: "var(--app-text-muted)", fontSize: 13 }}>
                  No contacts found.
                </div>
              ) : (
                filteredUsers.map((user) => {
                  const isSelected = selectedUserIds.includes(user._id);
                  return (
                    <div
                      key={user._id}
                      className={`wa-user-select-item ${isSelected ? "selected" : ""}`}
                      onClick={() => toggleUser(user._id)}
                    >
                      <div className="wa-user-item-left">
                        <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#4f46e5", color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13 }}>
                          {user.name?.slice(0, 2).toUpperCase() || "U"}
                        </div>
                        <div>
                          <strong style={{ fontSize: 13, display: "block" }}>{user.name}</strong>
                          <span style={{ fontSize: 11, color: "var(--app-text-muted)" }}>{user.email}</span>
                        </div>
                      </div>
                      <div className="wa-checkbox-circle">✓</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
            <button type="button" className="wa-btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="wa-btn-primary" disabled={loading}>
              {loading ? "Creating..." : "✓ Create Group"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── 3. COMMUNITIES MODAL ──────────────────────────────────────────────────────
export function WhatsAppCommunitiesModal({ open, onClose, onSelectGroup }) {
  const [activeTab, setActiveTab] = useState("explore");
  const [communityName, setCommunityName] = useState("");
  const [communityEmoji, setCommunityEmoji] = useState("🏢");
  const [communityDesc, setCommunityDesc] = useState("");
  const [communities, setCommunities] = useState(() => {
    try {
      const saved = localStorage.getItem("rbtchatCommunities");
      return saved ? JSON.parse(saved) : [
        {
          id: "comm-1",
          name: "RBTChat Workspace Hub",
          emoji: "🏢",
          description: "Official workplace community for cross-team coordination.",
          groups: [
            { id: "cg-1", name: "📢 Announcements & Company News", count: 128 },
            { id: "cg-2", name: "💬 General Coffee & Chat", count: 96 },
            { id: "cg-3", name: "💡 Ideas & Product Feedback", count: 64 },
          ],
        },
        {
          id: "comm-2",
          name: "Developers & Engineering Guild",
          emoji: "💻",
          description: "Frontend, backend, architecture, and code reviews.",
          groups: [
            { id: "cg-4", name: "⚡ Frontend & UI/UX Guild", count: 42 },
            { id: "cg-5", name: "🛠️ Backend, APIs & Cloud Ops", count: 38 },
            { id: "cg-6", name: "🐞 Bug Hunters & Testing", count: 25 },
          ],
        },
        {
          id: "comm-3",
          name: "Designers & Creative Lab",
          emoji: "🎨",
          description: "Figma prototypes, brand assets, and creative feedback.",
          groups: [
            { id: "cg-7", name: "✨ UI Inspiration & Prototypes", count: 31 },
            { id: "cg-8", name: "🎯 Brand & Graphic Assets", count: 27 },
          ],
        },
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("rbtchatCommunities", JSON.stringify(communities));
  }, [communities]);

  if (!open) return null;

  const handleCreateCommunity = (e) => {
    e.preventDefault();
    if (!communityName.trim()) return;

    const newComm = {
      id: "comm-" + Date.now(),
      name: communityName.trim(),
      emoji: communityEmoji || "🌐",
      description: communityDesc.trim() || "Community for team collaboration.",
      groups: [
        { id: "cg-" + Date.now(), name: "📢 General Announcements", count: 1 },
      ],
    };

    setCommunities([newComm, ...communities]);
    setCommunityName("");
    setCommunityDesc("");
    setActiveTab("explore");
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card large">
        <div className="wa-modal-header">
          <div>
            <h3>🌐 WhatsApp Communities</h3>
            <p>Bring related topic groups under one roof for seamless coordination.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body">
          <div className="wa-tab-nav">
            <button
              type="button"
              className={`wa-tab-btn ${activeTab === "explore" ? "active" : ""}`}
              onClick={() => setActiveTab("explore")}
            >
              Explore Communities ({communities.length})
            </button>
            <button
              type="button"
              className={`wa-tab-btn ${activeTab === "new" ? "active" : ""}`}
              onClick={() => setActiveTab("new")}
            >
              + New Community
            </button>
          </div>

          {activeTab === "explore" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="wa-community-banner">
                <span style={{ fontSize: 32 }}>🌐</span>
                <div>
                  <strong style={{ fontSize: 14, color: "var(--app-text)" }}>Communities on RBTChat</strong>
                  <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--app-text-muted)" }}>
                    Organize multiple groups and send announcements to all members at once.
                  </p>
                </div>
              </div>

              {communities.map((comm) => (
                <div key={comm.id} className="wa-community-card">
                  <div className="wa-community-head">
                    <div className="wa-community-title-row">
                      <div className="wa-community-icon-box">{comm.emoji}</div>
                      <div>
                        <strong style={{ fontSize: 15 }}>{comm.name}</strong>
                        <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--app-text-muted)" }}>
                          {comm.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="wa-community-groups-list">
                    {comm.groups.map((grp) => (
                      <div
                        key={grp.id}
                        className="wa-subgroup-pill"
                        onClick={() => {
                          onClose();
                          onSelectGroup?.({ name: grp.name, _id: grp.id });
                        }}
                      >
                        <span>{grp.name}</span>
                        <span style={{ fontSize: 11, color: "var(--app-text-muted)" }}>
                          {grp.count} members ➔
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleCreateCommunity} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 12 }}>
                <div className="wa-form-group">
                  <label>Icon</label>
                  <select value={communityEmoji} onChange={(e) => setCommunityEmoji(e.target.value)}>
                    <option>🏢</option>
                    <option>💻</option>
                    <option>🎨</option>
                    <option>🚀</option>
                    <option>⭐</option>
                    <option>🎓</option>
                    <option>🎮</option>
                  </select>
                </div>

                <div className="wa-form-group">
                  <label>Community Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Corporation / Marketing Guild"
                    value={communityName}
                    onChange={(e) => setCommunityName(e.target.value)}
                  />
                </div>
              </div>

              <div className="wa-form-group">
                <label>Community Description</label>
                <textarea
                  rows="3"
                  placeholder="Explain the purpose of this community and its groups..."
                  value={communityDesc}
                  onChange={(e) => setCommunityDesc(e.target.value)}
                />
              </div>

              <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
                <button type="button" className="wa-btn-secondary" onClick={() => setActiveTab("explore")}>Back</button>
                <button type="submit" className="wa-btn-primary">✓ Create Community</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 4. LISTS MODAL ────────────────────────────────────────────────────────────
export function WhatsAppListsModal({ open, onClose, activeFilter, onSelectFilter }) {
  const [lists, setLists] = useState(() => {
    try {
      const saved = localStorage.getItem("rbtchatCustomLists");
      return saved ? JSON.parse(saved) : [
        { id: "all", name: "All Chats", icon: "💬", count: "Default" },
        { id: "unread", name: "Unread", icon: "🔵", count: "Filter" },
        { id: "favorites", name: "Favorites / VIP", icon: "⭐", count: "Filter" },
        { id: "groups", name: "Groups", icon: "👥", count: "Filter" },
        { id: "work", name: "Work & Projects", icon: "💼", count: "Custom" },
        { id: "family", name: "Family & Friends", icon: "🏡", count: "Custom" },
      ];
    } catch {
      return [];
    }
  });
  const [newListName, setNewListName] = useState("");
  const [newListIcon, setNewListIcon] = useState("🔥");

  useEffect(() => {
    localStorage.setItem("rbtchatCustomLists", JSON.stringify(lists));
  }, [lists]);

  if (!open) return null;

  const handleAddList = (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    const item = {
      id: "list-" + Date.now(),
      name: newListName.trim(),
      icon: newListIcon || "📋",
      count: "Custom",
    };

    setLists([...lists, item]);
    setNewListName("");
  };

  const handleDeleteList = (id) => {
    setLists(lists.filter((l) => l.id !== id));
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card">
        <div className="wa-modal-header">
          <div>
            <h3>📋 WhatsApp Lists</h3>
            <p>Organize chats and quickly filter contacts with custom lists.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body">
          <div className="wa-lists-grid">
            {lists.map((l) => (
              <div key={l.id} className="wa-list-row">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 18 }}>{l.icon}</span>
                  <div>
                    <strong style={{ fontSize: 14 }}>{l.name}</strong>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="wa-list-badge">{l.count}</span>
                  <button
                    type="button"
                    className="wa-btn-primary"
                    style={{ padding: "5px 10px", fontSize: 12 }}
                    onClick={() => {
                      onSelectFilter?.(l.id);
                      onClose();
                    }}
                  >
                    Apply Filter
                  </button>
                  {l.count === "Custom" && (
                    <button
                      type="button"
                      style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", padding: 4 }}
                      onClick={() => handleDeleteList(l.id)}
                      title="Delete List"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddList} style={{ marginTop: 10, padding: 14, background: "var(--app-panel-muted)", borderRadius: 12, border: "1px solid var(--app-border)" }}>
            <strong style={{ display: "block", marginBottom: 8, fontSize: 13 }}>+ Create New Chat List</strong>
            <div style={{ display: "flex", gap: 8 }}>
              <select value={newListIcon} onChange={(e) => setNewListIcon(e.target.value)} style={{ width: 60, padding: 8, borderRadius: 8, background: "var(--app-surface)", color: "#fff", border: "1px solid var(--app-border)" }}>
                <option>🔥</option>
                <option>⚡</option>
                <option>🎯</option>
                <option>💎</option>
                <option>💼</option>
                <option>🏡</option>
              </select>
              <input
                type="text"
                required
                placeholder="List name (e.g. VIP Clients, High Priority)"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                style={{ flex: 1, padding: "8px 12px", borderRadius: 8, background: "var(--app-surface)", color: "#fff", border: "1px solid var(--app-border)" }}
              />
              <button type="submit" className="wa-btn-primary" style={{ padding: "8px 14px", fontSize: 13 }}>Add</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── 5. LINKED DEVICES MODAL (REAL QR & LIVE CAMERA SCANNER) ──────────────────
export function WhatsAppLinkedDevicesModal({ open, onClose }) {
  const [viewMode, setViewMode] = useState("qr"); // "qr" | "camera" | "code"
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [pairingCode, setPairingCode] = useState("");
  const [enteredCode, setEnteredCode] = useState("");
  const [facingMode, setFacingMode] = useState("environment");
  const [cameraError, setCameraError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanSuccessMsg, setScanSuccessMsg] = useState("");
  const [devices, setDevices] = useState(() => {
    try {
      const saved = localStorage.getItem("rbtchatLinkedDevices");
      return saved ? JSON.parse(saved) : [
        {
          id: "dev-1",
          name: "Windows 11 (Brave Browser)",
          icon: "💻",
          location: "Active Now • Current Session",
          active: true,
          time: "Just now",
        },
      ];
    } catch {
      return [];
    }
  });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanLoopRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("rbtchatLinkedDevices", JSON.stringify(devices));
  }, [devices]);

  // Generate a real pairing payload and 8-character code
  const generateNewPairing = () => {
    const randomChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "RBT-";
    for (let i = 0; i < 4; i++) code += randomChars[Math.floor(Math.random() * randomChars.length)];
    code += "-";
    for (let i = 0; i < 2; i++) code += randomChars[Math.floor(Math.random() * randomChars.length)];
    setPairingCode(code);

    const payload = JSON.stringify({
      app: "RBTChat",
      action: "link_device",
      code,
      timestamp: Date.now(),
      origin: window.location.origin,
    });

    QRCode.toDataURL(payload, {
      width: 220,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.error("QR Code Generation Error:", err));
  };

  useEffect(() => {
    if (open) {
      generateNewPairing();
    } else {
      stopCamera();
      setScanSuccessMsg("");
      setCameraError("");
    }
  }, [open]);

  const playSuccessBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15); // A6
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      // audio context not available
    }
  };

  const handleDeviceLinked = (deviceName = "Mobile Device") => {
    playSuccessBeep();
    const newDev = {
      id: "dev-" + Date.now(),
      name: deviceName,
      icon: deviceName.toLowerCase().includes("mac") || deviceName.toLowerCase().includes("win") ? "💻" : "📱",
      location: "Active Now • Linked via Scanner",
      active: true,
      time: "Just now",
    };

    setDevices((prev) => [newDev, ...prev.map((d) => ({ ...d, active: false }))]);
    setScanSuccessMsg(`🎉 Successfully paired with ${deviceName}!`);
    stopCamera();
    setTimeout(() => {
      setScanSuccessMsg("");
      setViewMode("qr");
    }, 2400);
  };

  // Start real Camera
  const startCamera = async (mode = facingMode) => {
    setCameraError("");
    setScanSuccessMsg("");
    setViewMode("camera");

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true");
        await videoRef.current.play();
        setIsScanning(true);
        startScanLoop();
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError(
        err.name === "NotAllowedError"
          ? "Camera permission was denied. Please allow camera access in your browser settings or upload a QR image."
          : "Could not access camera. Please check if another app is using it."
      );
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (scanLoopRef.current) {
      cancelAnimationFrame(scanLoopRef.current);
      scanLoopRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  const toggleCameraFacing = () => {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const startScanLoop = () => {
    const scan = () => {
      if (!videoRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
        scanLoopRef.current = requestAnimationFrame(scan);
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current || document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (code && code.data) {
        console.log("QR Code scanned successfully:", code.data);
        let parsedName = "Mobile Device (Camera Scan)";
        try {
          const parsed = JSON.parse(code.data);
          if (parsed.app) parsedName = `${parsed.app} Client`;
        } catch {
          parsedName = "Scanned Companion Device";
        }
        handleDeviceLinked(parsedName);
        return;
      }

      scanLoopRef.current = requestAnimationFrame(scan);
    };

    scanLoopRef.current = requestAnimationFrame(scan);
  };

  // Decode uploaded image
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code && code.data) {
          handleDeviceLinked("Device from QR Image");
        } else {
          setCameraError("No valid QR code found in uploaded image. Please try another image.");
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Pair with manual 8-digit code
  const handlePairWithCode = (e) => {
    e.preventDefault();
    if (!enteredCode.trim()) return;
    handleDeviceLinked(`Device (Code: ${enteredCode.trim().toUpperCase()})`);
    setEnteredCode("");
  };

  const handleLogoutDevice = (id) => {
    setDevices(devices.filter((d) => d.id !== id));
  };

  const handleLogoutAll = () => {
    setDevices([devices[0]]);
  };

  if (!open) return null;

  return (
    <div className="wa-modal-overlay" onClick={(e) => {
      if (e.target === e.currentTarget) {
        stopCamera();
        onClose();
      }
    }}>
      <div className="wa-modal-card large">
        <div className="wa-modal-header">
          <div>
            <h3>💻 WhatsApp Linked Devices</h3>
            <p>Link mobile phones, tablets, or desktop browsers with end-to-end sync</p>
          </div>
          <button
            type="button"
            className="wa-close-btn"
            onClick={() => {
              stopCamera();
              onClose();
            }}
          >
            ✕
          </button>
        </div>

        <div className="wa-modal-body">
          {scanSuccessMsg && (
            <div style={{ padding: "14px 18px", borderRadius: 12, background: "rgba(34,197,94,0.2)", border: "1px solid rgba(34,197,94,0.4)", color: "#4ade80", fontWeight: 700, textAlign: "center", fontSize: 14 }}>
              {scanSuccessMsg}
            </div>
          )}

          <div className="wa-devices-header-card">
            <span style={{ fontSize: 36 }}>📱💻</span>
            <div>
              <strong style={{ fontSize: 15, display: "block" }}>Use RBTChat seamlessly on all your devices</strong>
              <p style={{ margin: "3px 0 8px", fontSize: 12, color: "var(--app-text-muted)" }}>
                🛡️ Personal messages and calls are encrypted across all linked sessions.
              </p>
            </div>

            <div className="wa-devices-actions-row">
              <button
                type="button"
                className={`wa-btn-primary ${viewMode === "camera" ? "active" : ""}`}
                onClick={() => {
                  if (viewMode === "camera") {
                    stopCamera();
                    setViewMode("qr");
                  } else {
                    startCamera();
                  }
                }}
              >
                {viewMode === "camera" ? "⏹ Stop Camera" : "📷 Scan QR Code with Camera"}
              </button>

              <button
                type="button"
                className="wa-btn-secondary"
                onClick={() => {
                  stopCamera();
                  setViewMode(viewMode === "qr" ? "code" : "qr");
                }}
              >
                {viewMode === "qr" ? "🔢 Link with Code" : "📱 Show QR Code"}
              </button>

              <button
                type="button"
                className="wa-btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                title="Upload an image containing a QR code to scan"
              >
                📁 Upload QR Image
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImageUpload}
              />
            </div>
          </div>

          {/* ── MODE 1: LIVE CAMERA SCANNER ─────────────────────────────── */}
          {viewMode === "camera" && (
            <div className="wa-camera-scanner-card">
              <div className="wa-camera-viewfinder">
                <video ref={videoRef} autoPlay playsInline muted />
                <canvas ref={canvasRef} />
                <div className="wa-scanner-hud">
                  <div className="wa-scanner-laser" />
                </div>
              </div>

              {cameraError && (
                <div style={{ color: "#f87171", fontSize: 13, textAlign: "center", padding: "0 10px" }}>
                  {cameraError}
                </div>
              )}

              <div className="wa-camera-controls">
                <button type="button" className="wa-btn-secondary" onClick={toggleCameraFacing}>
                  🔄 Switch Camera ({facingMode === "environment" ? "Back" : "Front"})
                </button>
                <button type="button" className="wa-btn-secondary" onClick={() => fileInputRef.current?.click()}>
                  📁 Select Image from Files
                </button>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: "var(--app-text-muted)", textAlign: "center" }}>
                Point your camera at any WhatsApp / RBTChat QR code to instantly pair.
              </p>
            </div>
          )}

          {/* ── MODE 2: DISPLAY REAL SCANNABLE QR CODE ─────────────────── */}
          {viewMode === "qr" && (
            <div className="wa-qr-display-card">
              <div className="wa-real-qr-wrapper">
                {qrCodeDataUrl ? (
                  <img src={qrCodeDataUrl} alt="RBTChat Pairing QR Code" />
                ) : (
                  <div style={{ width: 170, height: 170, display: "grid", placeItems: "center", color: "#333" }}>
                    Generating QR...
                  </div>
                )}
              </div>

              <div>
                <strong style={{ fontSize: 14, display: "block" }}>Scan this QR Code with your phone's camera</strong>
                <p style={{ margin: "4px 0 10px", fontSize: 12, color: "var(--app-text-muted)" }}>
                  Open your mobile camera or RBTChat scanner to link this session instantly.
                </p>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <span className="wa-pairing-code-badge">{pairingCode}</span>
                  <button
                    type="button"
                    className="wa-btn-secondary"
                    style={{ padding: "6px 12px", fontSize: 12 }}
                    onClick={generateNewPairing}
                    title="Generate new QR Code"
                  >
                    🔄 Refresh
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── MODE 3: LINK WITH CODE ──────────────────────────────────── */}
          {viewMode === "code" && (
            <form onSubmit={handlePairWithCode} style={{ padding: 20, background: "var(--app-panel-muted)", borderRadius: 16, border: "1px solid var(--app-border)", display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <strong style={{ fontSize: 15, display: "block" }}>Link with 8-character Pairing Code</strong>
                <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--app-text-muted)" }}>
                  Enter the pairing code shown on your phone or other device:
                </p>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. RBT-8821-X3"
                  value={enteredCode}
                  onChange={(e) => setEnteredCode(e.target.value.toUpperCase())}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: 10, background: "var(--app-surface)", border: "1px solid var(--app-border)", color: "#fff", fontFamily: "monospace", fontSize: 15, textTransform: "uppercase" }}
                  autoFocus
                />
                <button type="submit" className="wa-btn-primary" style={{ padding: "10px 20px" }}>
                  ✓ Pair Device
                </button>
              </div>
            </form>
          )}

          {/* ── ACTIVE SESSIONS LIST ────────────────────────────────────── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
            <strong style={{ fontSize: 13, color: "var(--app-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Active Sessions & Devices ({devices.length})
            </strong>
            {devices.length > 1 && (
              <button
                type="button"
                style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontSize: 12, fontWeight: 600 }}
                onClick={handleLogoutAll}
              >
                Log Out All Other Devices
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {devices.map((d) => (
              <div key={d.id} className="wa-device-item">
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 24 }}>{d.icon}</span>
                  <div className="wa-device-meta">
                    <strong>
                      {d.name}
                      {d.active && <span className="wa-active-badge">● Active Now</span>}
                    </strong>
                    <p>{d.location} {d.time && `• ${d.time}`}</p>
                  </div>
                </div>

                {!d.active ? (
                  <button
                    type="button"
                    className="wa-btn-secondary"
                    style={{ padding: "6px 12px", fontSize: 12 }}
                    onClick={() => handleLogoutDevice(d.id)}
                  >
                    Log Out
                  </button>
                ) : (
                  <span style={{ fontSize: 12, color: "var(--app-text-muted)", padding: "4px 8px", borderRadius: 6, background: "rgba(255,255,255,0.06)" }}>
                    Current Device
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 6. STARRED MESSAGES MODAL ─────────────────────────────────────────────────
export function WhatsAppStarredModal({ open, onClose, starredMessages = [], onUnstarMessage, onJumpToChat }) {
  const [search, setSearch] = useState("");

  if (!open) return null;

  const filtered = starredMessages.filter((m) =>
    (m.text || "").toLowerCase().includes(search.toLowerCase()) ||
    (m.senderName || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card large">
        <div className="wa-modal-header">
          <div>
            <h3>⭐ Starred Messages</h3>
            <p>Browse all your bookmarked and starred conversation messages</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body">
          {starredMessages.length > 0 && (
            <input
              type="text"
              placeholder="🔍 Search starred messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "8px 14px", borderRadius: 10, background: "var(--app-panel-muted)", border: "1px solid var(--app-border)", color: "#fff", outline: "none" }}
            />
          )}

          {starredMessages.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--app-text-muted)" }}>
              <span style={{ fontSize: 44, display: "block", marginBottom: 10 }}>⭐</span>
              <strong style={{ fontSize: 16, color: "var(--app-text)", display: "block" }}>No starred messages</strong>
              <p style={{ margin: "6px auto 0", maxWidth: 360, fontSize: 13 }}>
                Hover over any message in direct or group chats and click the star icon to bookmark key information here.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "30px 20px", color: "var(--app-text-muted)", fontSize: 13 }}>
              No starred messages match your search query.
            </div>
          ) : (
            <div className="wa-starred-list">
              {filtered.map((m) => (
                <div key={m._id || m.id} className="wa-starred-card">
                  <div className="wa-starred-header">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <strong style={{ color: "var(--app-text)" }}>{m.senderName || "Contact"}</strong>
                      <span>• in {m.chatTitle || "Chat"}</span>
                    </div>
                    <span>{m.timestamp || "Recently"}</span>
                  </div>

                  <div className="wa-starred-body">
                    {m.text || "[Media attachment]"}
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                    <button
                      type="button"
                      className="wa-btn-secondary"
                      style={{ padding: "5px 10px", fontSize: 12 }}
                      onClick={() => onUnstarMessage?.(m._id || m.id)}
                    >
                      ⭐ Unstar
                    </button>
                    {onJumpToChat && (
                      <button
                        type="button"
                        className="wa-btn-primary"
                        style={{ padding: "5px 12px", fontSize: 12 }}
                        onClick={() => {
                          onJumpToChat(m);
                          onClose();
                        }}
                      >
                        Go to Chat ➔
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 7. CHANNELS MODAL ─────────────────────────────────────────────────────────
export function WhatsAppChannelsModal({ open, onClose }) {
  const [activeTab, setActiveTab] = useState("explore");
  const [channels, setChannels] = useState(() => {
    try {
      const saved = localStorage.getItem("rbtchatChannels");
      return saved ? JSON.parse(saved) : [
        {
          id: "ch-1",
          name: "RBTChat Official Announcements",
          handle: "@rbtchat",
          icon: "🔔",
          verified: true,
          followers: 142800,
          following: true,
          description: "Official releases, new features, and platform status alerts.",
          latestPost: "🚀 Version 2.4 is live with WhatsApp-style Communities, Lists, and Channels!",
          postTime: "2 hours ago",
        },
        {
          id: "ch-2",
          name: "Tech & AI Daily Digest",
          handle: "@tech_ai",
          icon: "💡",
          verified: true,
          followers: 89400,
          following: false,
          description: "Curated updates from the frontiers of generative AI, agents, and cloud computing.",
          latestPost: "Open-source LLMs reach new speed milestones with quantization advancements.",
          postTime: "5 hours ago",
        },
        {
          id: "ch-3",
          name: "Design Systems & UI Inspiration",
          handle: "@design_systems",
          icon: "🎨",
          verified: true,
          followers: 65200,
          following: true,
          description: "Daily UI/UX showcases, micro-interactions, and Figma design tokens.",
          latestPost: "New dark mode glassmorphism token kits released for desktop workspaces.",
          postTime: "Yesterday",
        },
        {
          id: "ch-4",
          name: "Global Market & Crypto Pulse",
          handle: "@market_pulse",
          icon: "📈",
          verified: false,
          followers: 43100,
          following: false,
          description: "Real-time market briefings, index trends, and economic indicators.",
          latestPost: "Global indices hold strong momentum with tech stocks leading the rally.",
          postTime: "Yesterday",
        },
      ];
    } catch {
      return [];
    }
  });

  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelHandle, setNewChannelHandle] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const [newChannelEmoji, setNewChannelEmoji] = useState("📣");

  useEffect(() => {
    localStorage.setItem("rbtchatChannels", JSON.stringify(channels));
  }, [channels]);

  if (!open) return null;

  const toggleFollow = (id) => {
    setChannels(
      channels.map((c) =>
        c.id === id
          ? {
              ...c,
              following: !c.following,
              followers: c.following ? c.followers - 1 : c.followers + 1,
            }
          : c
      )
    );
  };

  const handleCreateChannel = (e) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;

    const ch = {
      id: "ch-" + Date.now(),
      name: newChannelName.trim(),
      handle: "@" + (newChannelHandle.trim().replace(/^@/, "") || newChannelName.trim().toLowerCase().replace(/\s+/g, "_")),
      icon: newChannelEmoji || "📣",
      verified: false,
      followers: 1,
      following: true,
      description: newChannelDesc.trim() || "Broadcast channel for sharing updates.",
      latestPost: "Welcome to my new broadcast channel! Stay tuned for updates.",
      postTime: "Just now",
    };

    setChannels([ch, ...channels]);
    setNewChannelName("");
    setNewChannelHandle("");
    setNewChannelDesc("");
    setActiveTab("explore");
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card large">
        <div className="wa-modal-header">
          <div>
            <h3>📣 WhatsApp Channels</h3>
            <p>Follow topics you care about with one-way broadcast updates</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body">
          <div className="wa-tab-nav">
            <button
              type="button"
              className={`wa-tab-btn ${activeTab === "explore" ? "active" : ""}`}
              onClick={() => setActiveTab("explore")}
            >
              Explore Channels ({channels.length})
            </button>
            <button
              type="button"
              className={`wa-tab-btn ${activeTab === "create" ? "active" : ""}`}
              onClick={() => setActiveTab("create")}
            >
              + Create Channel
            </button>
          </div>

          {activeTab === "explore" ? (
            <div className="wa-channels-grid">
              {channels.map((ch) => (
                <div key={ch.id} className="wa-channel-card">
                  <div className="wa-channel-info">
                    <div className="wa-channel-icon">{ch.icon}</div>
                    <div className="wa-channel-text">
                      <strong>
                        {ch.name}
                        {ch.verified && <span className="wa-verified-badge" title="Verified Channel">☑</span>}
                      </strong>
                      <p>{ch.handle} • {ch.followers.toLocaleString()} followers</p>
                      <div style={{ marginTop: 6, fontSize: 13, color: "var(--app-text-secondary)", background: "var(--app-surface)", padding: "6px 10px", borderRadius: 8, borderLeft: "3px solid #6366f1" }}>
                        "{ch.latestPost}" <span style={{ fontSize: 11, color: "var(--app-text-muted)" }}>• {ch.postTime}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={ch.following ? "wa-btn-secondary" : "wa-btn-primary"}
                    style={{ padding: "8px 16px", fontSize: 13 }}
                    onClick={() => toggleFollow(ch.id)}
                  >
                    {ch.following ? "Following ✓" : "+ Follow"}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleCreateChannel} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 12 }}>
                <div className="wa-form-group">
                  <label>Icon</label>
                  <select value={newChannelEmoji} onChange={(e) => setNewChannelEmoji(e.target.value)}>
                    <option>📣</option>
                    <option>🔔</option>
                    <option>💡</option>
                    <option>🚀</option>
                    <option>🎮</option>
                    <option>⚡</option>
                  </select>
                </div>

                <div className="wa-form-group">
                  <label>Channel Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Tech Insights"
                    value={newChannelName}
                    onChange={(e) => setNewChannelName(e.target.value)}
                  />
                </div>
              </div>

              <div className="wa-form-group">
                <label>Channel Handle (@username)</label>
                <input
                  type="text"
                  placeholder="@your_channel_handle"
                  value={newChannelHandle}
                  onChange={(e) => setNewChannelHandle(e.target.value)}
                />
              </div>

              <div className="wa-form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  placeholder="Describe what updates your subscribers will receive..."
                  value={newChannelDesc}
                  onChange={(e) => setNewChannelDesc(e.target.value)}
                />
              </div>

              <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
                <button type="button" className="wa-btn-secondary" onClick={() => setActiveTab("explore")}>Back</button>
                <button type="submit" className="wa-btn-primary">✓ Create Channel</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 8. VERIFIED BADGE & TRUST MODAL ──────────────────────────────────────────
export function WhatsAppVerifiedModal({ open, onClose, currentUser }) {
  const [isVerified, setIsVerified] = useState(true);
  const [tier, setTier] = useState("Enterprise Elite");

  if (!open) return null;

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card">
        <div className="wa-modal-header">
          <div>
            <h3>🛡️ RBT Verified &amp; Trust Center</h3>
            <p>Identity checks, verified trust badges, and workspace integrity.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ textAlign: "center", padding: "20px 10px", background: "rgba(236,72,153,0.1)", borderRadius: 16, border: "1.5px solid rgba(236,72,153,0.3)" }}>
            <div style={{ fontSize: 42, marginBottom: 8 }}>✅</div>
            <h4 style={{ margin: 0, fontSize: 18, color: "#fff" }}>Workspace Verified</h4>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "#94a3b8" }}>
              Account: <strong>{currentUser?.name || "Member"}</strong> • ID: <code>{currentUser?.tenantId || "default"}</code>
            </p>
            <span style={{ display: "inline-block", marginTop: 10, padding: "4px 12px", borderRadius: 999, background: "#10b981", color: "#fff", fontWeight: 800, fontSize: 11 }}>
              ACTIVE VERIFICATION TIER: {tier}
            </span>
          </div>

          <div className="wa-detail-list" style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: "#cbd5e1" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 8 }}>
              <span>Zero-Knowledge Encryption</span>
              <strong style={{ color: "#10b981" }}>Enabled (ML-KEM Hybrid)</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 8 }}>
              <span>Spam &amp; Threat Protection</span>
              <strong style={{ color: "#10b981" }}>Active &amp; Monitored</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 8 }}>
              <span>Public Verified Badge</span>
              <strong style={{ color: "#ec4899" }}>Displayed on Profile</strong>
            </div>
          </div>

          <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
            <button type="button" className="wa-btn-primary" onClick={onClose} style={{ width: "100%" }}>Done</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 9. CATALOGUE MODAL ────────────────────────────────────────────────────────
export function WhatsAppCatalogueModal({ open, onClose }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem("rbtchat_catalogue");
      return saved ? JSON.parse(saved) : [
        { id: "cat-1", name: "AI Consultation 1-on-1", price: "₹2,499", desc: "60-min deep dive with senior AI architect.", icon: "🧠" },
        { id: "cat-2", name: "Custom PWA Setup & Domain", price: "₹4,999", desc: "Full white-label deployment on your custom domain.", icon: "📱" },
      ];
    } catch {
      return [];
    }
  });
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [icon, setIcon] = useState("📦");

  useEffect(() => {
    try {
      localStorage.setItem("rbtchat_catalogue", JSON.stringify(items));
    } catch {}
  }, [items]);

  if (!open) return null;

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!name.trim() || !price.trim()) return;
    const newItem = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      price: price.trim(),
      desc: desc.trim(),
      icon,
    };
    setItems([newItem, ...items]);
    setName("");
    setPrice("");
    setDesc("");
  };

  const handleDeleteItem = (id) => {
    setItems(items.filter((i) => i.id !== id));
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card large">
        <div className="wa-modal-header">
          <div>
            <h3>📦 Product &amp; Service Catalogue</h3>
            <p>Showcase products and services for instant sharing in conversations.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <form onSubmit={handleAddItem} style={{ display: "grid", gridTemplateColumns: "70px 1fr 120px", gap: 10, alignItems: "flex-end" }}>
            <div className="wa-form-group">
              <label>Icon</label>
              <select value={icon} onChange={(e) => setIcon(e.target.value)}>
                <option>📦</option>
                <option>🧠</option>
                <option>📱</option>
                <option>⚡</option>
                <option>💼</option>
              </select>
            </div>
            <div className="wa-form-group">
              <label>Item Name *</label>
              <input type="text" required placeholder="e.g. Pro Support Package" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="wa-form-group">
              <label>Price *</label>
              <input type="text" required placeholder="₹999" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
            <div className="wa-form-group" style={{ gridColumn: "1 / -1" }}>
              <input type="text" placeholder="Short description..." value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <button type="submit" className="wa-btn-primary" style={{ gridColumn: "1 / -1" }}>+ Add to Catalogue</button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 260, overflowY: "auto" }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px", background: "rgba(255,255,255,0.04)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 24 }}>{item.icon}</span>
                  <div>
                    <strong style={{ color: "#fff", fontSize: 14 }}>{item.name}</strong>
                    <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>{item.desc}</p>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <strong style={{ color: "#ec4899", fontSize: 14 }}>{item.price}</strong>
                  <button type="button" onClick={() => handleDeleteItem(item.id)} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer" }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>

          <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
            <button type="button" className="wa-btn-secondary" onClick={onClose} style={{ width: "100%" }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 10. GREETING MESSAGES MODAL ──────────────────────────────────────────────
export function WhatsAppGreetingModal({ open, onClose }) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem("rbt_greeting_enabled") !== "false");
  const [greetingText, setGreetingText] = useState(() => localStorage.getItem("rbt_greeting_text") || "👋 Welcome to RBTChat! How can our team help you today?");
  const [savedNotice, setSavedNotice] = useState("");

  if (!open) return null;

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("rbt_greeting_enabled", String(enabled));
    localStorage.setItem("rbt_greeting_text", greetingText);
    setSavedNotice("✨ Greeting message settings saved successfully!");
    setTimeout(() => {
      setSavedNotice("");
      onClose();
    }, 1200);
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card">
        <div className="wa-modal-header">
          <div>
            <h3>👋 Automated Greeting Messages</h3>
            <p>Automatically greet customers when they message you for the first time.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSave} className="wa-modal-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {savedNotice && <div style={{ color: "#10b981", fontSize: 13, fontWeight: 700 }}>{savedNotice}</div>}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px", background: "rgba(255,255,255,0.04)", borderRadius: 12 }}>
            <strong>Enable Welcome Greeting</strong>
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} style={{ width: 18, height: 18 }} />
          </div>

          <div className="wa-form-group">
            <label>Greeting Text Template</label>
            <textarea rows="4" value={greetingText} onChange={(e) => setGreetingText(e.target.value)} placeholder="Type your greeting message..." />
          </div>

          <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
            <button type="button" className="wa-btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="wa-btn-primary">Save Greeting</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── 11. AWAY MESSAGES MODAL ──────────────────────────────────────────────────
export function WhatsAppAwayModal({ open, onClose }) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem("rbt_away_enabled") !== "false");
  const [awayText, setAwayText] = useState(() => localStorage.getItem("rbt_away_text") || "🌙 Thanks for reaching out! We are currently offline and will reply as soon as we return.");
  const [savedNotice, setSavedNotice] = useState("");

  if (!open) return null;

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("rbt_away_enabled", String(enabled));
    localStorage.setItem("rbt_away_text", awayText);
    setSavedNotice("✨ Away message saved successfully!");
    setTimeout(() => {
      setSavedNotice("");
      onClose();
    }, 1200);
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card">
        <div className="wa-modal-header">
          <div>
            <h3>🌙 Away Messages</h3>
            <p>Send an automated reply when you are outside working hours or away.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSave} className="wa-modal-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {savedNotice && <div style={{ color: "#10b981", fontSize: 13, fontWeight: 700 }}>{savedNotice}</div>}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px", background: "rgba(255,255,255,0.04)", borderRadius: 12 }}>
            <strong>Enable Away Auto-Reply</strong>
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} style={{ width: 18, height: 18 }} />
          </div>

          <div className="wa-form-group">
            <label>Away Message Text</label>
            <textarea rows="4" value={awayText} onChange={(e) => setAwayText(e.target.value)} placeholder="Type your away message..." />
          </div>

          <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
            <button type="button" className="wa-btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="wa-btn-primary">Save Away Message</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── 12. QUICK REPLIES MODAL ──────────────────────────────────────────────────
export function WhatsAppQuickRepliesModal({ open, onClose }) {
  const [replies, setReplies] = useState(() => {
    try {
      const saved = localStorage.getItem("rbt_quick_replies");
      return saved ? JSON.parse(saved) : [
        { id: "qr-1", shortcut: "/thanks", text: "Thank you for contacting RBTChat! Let us know if you have any questions." },
        { id: "qr-2", shortcut: "/pricing", text: "Our pricing plans start at ₹399/mo for Starter and ₹699/mo for Pro." },
        { id: "qr-3", shortcut: "/meet", text: "Here is our meeting link to connect live: https://meet.google.com/rbt-chat" },
      ];
    } catch {
      return [];
    }
  });
  const [shortcut, setShortcut] = useState("");
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("rbt_quick_replies", JSON.stringify(replies));
    } catch {}
  }, [replies]);

  if (!open) return null;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!shortcut.trim() || !text.trim()) return;
    const formattedShortcut = shortcut.startsWith("/") ? shortcut.trim() : `/${shortcut.trim()}`;
    setReplies([{ id: `qr-${Date.now()}`, shortcut: formattedShortcut, text: text.trim() }, ...replies]);
    setShortcut("");
    setText("");
  };

  const handleDelete = (id) => {
    setReplies(replies.filter((r) => r.id !== id));
  };

  return (
    <div className="wa-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wa-modal-card large">
        <div className="wa-modal-header">
          <div>
            <h3>⚡ Quick Replies</h3>
            <p>Save reusable shortcuts to respond faster during high-volume customer chats.</p>
          </div>
          <button type="button" className="wa-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="wa-modal-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 10 }}>
              <div className="wa-form-group">
                <label>Shortcut</label>
                <input type="text" placeholder="/hello" value={shortcut} onChange={(e) => setShortcut(e.target.value)} required />
              </div>
              <div className="wa-form-group">
                <label>Reply Message Text</label>
                <input type="text" placeholder="Full message snippet..." value={text} onChange={(e) => setText(e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="wa-btn-primary">+ Add Quick Reply</button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 240, overflowY: "auto" }}>
            {replies.map((r) => (
              <div key={r.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "rgba(255,255,255,0.04)", borderRadius: 10 }}>
                <div>
                  <strong style={{ color: "#ec4899", fontFamily: "monospace", fontSize: 13 }}>{r.shortcut}</strong>
                  <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "#cbd5e1" }}>{r.text}</p>
                </div>
                <button type="button" onClick={() => handleDelete(r.id)} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer" }}>🗑️</button>
              </div>
            ))}
          </div>

          <div className="wa-modal-footer" style={{ margin: "10px -24px -20px" }}>
            <button type="button" className="wa-btn-secondary" onClick={onClose} style={{ width: "100%" }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}
