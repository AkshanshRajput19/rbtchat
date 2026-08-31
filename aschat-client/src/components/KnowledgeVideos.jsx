import React, { useState, useMemo, useEffect } from "react";
import "./KnowledgeVideos.css";
import { useToast } from "../context/ToastContext";

// ─── Default Curated Knowledgeable Videos Data ─────────────────────────────────
const DEFAULT_KNOWLEDGE_VIDEOS = [
  {
    id: "vid-getting-started",
    title: "Getting Started with RBTChat: Full Workspace Tour",
    category: "Getting Started",
    duration: "6:45",
    level: "Beginner",
    featured: true,
    author: "RBTChat Core Team",
    views: "3.2k",
    date: "Aug 2026",
    summary:
      "A complete end-to-end walkthrough of RBTChat. Learn how to navigate chats, send attachments, manage groups, and customize your workspace branding.",
    tags: ["Onboarding", "Navigation", "Basics"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)",
    chapters: [
      { time: "0:00", title: "Introduction & Interface Overview" },
      { time: "1:30", title: "Starting Direct & Group Chats" },
      { time: "3:15", title: "Voice Notes & Video Calling" },
      { time: "5:00", title: "Customizing Themes & Notifications" },
    ],
    tips: [
      "Use keyboard shortcuts to quickly jump between active conversations.",
      "Pin your most important contacts to the top of your chat list.",
    ],
  },
  {
    id: "vid-ai-assistant",
    title: "Mastering the AI Chat Assistant & Smart Replies",
    category: "AI & Automation",
    duration: "5:20",
    level: "Intermediate",
    featured: true,
    author: "AI Research Lab",
    views: "2.8k",
    date: "Aug 2026",
    summary:
      "Learn how to leverage generative AI within RBTChat to summarize long threads, generate professional replies, and draft business messages in seconds.",
    tags: ["AI Assistant", "Smart Reply", "Productivity"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #4a044e 0%, #701a75 50%, #a21caf 100%)",
    chapters: [
      { time: "0:00", title: "Configuring AI Assistant Modes" },
      { time: "1:45", title: "Smart Reply Suggestions in Live Chat" },
      { time: "3:30", title: "Summarizing Chat Histories with 1 Click" },
    ],
    tips: [
      "Set custom system instructions in AI Settings to match your company's tone of voice.",
    ],
  },
  {
    id: "vid-encryption-privacy",
    title: "End-to-End Encryption & Enterprise Privacy Setup",
    category: "Security & Privacy",
    duration: "4:50",
    level: "Advanced",
    author: "Security Architecture",
    views: "1.9k",
    date: "Aug 2026",
    summary:
      "Deep dive into cryptographic key exchange, two-factor authentication (2FA), ephemeral messages, and data protection policies.",
    tags: ["Security", "Encryption", "2FA"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)",
    chapters: [
      { time: "0:00", title: "Cryptographic Key Architecture" },
      { time: "1:50", title: "Enabling Two-Factor Authentication" },
      { time: "3:20", title: "Managing Disappearing Messages" },
    ],
    tips: [
      "Always verify security codes with sensitive business partners for zero-trust integrity.",
    ],
  },
  {
    id: "vid-groups-communities",
    title: "Managing Broadcast Channels, Groups & Communities",
    category: "Groups & Channels",
    duration: "7:15",
    level: "Intermediate",
    author: "Community Ops",
    views: "2.4k",
    date: "Aug 2026",
    summary:
      "Step-by-step guide to creating broadcast channels, organizing topic-based communities, setting admin permissions, and inviting team members.",
    tags: ["Communities", "Channels", "Team Collaboration"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #7c2d12 0%, #9a3412 50%, #c2410c 100%)",
    chapters: [
      { time: "0:00", title: "Creating Groups vs Broadcast Channels" },
      { time: "2:10", title: "Admin Controls & Member Moderation" },
      { time: "4:40", title: "Generating Invite Links & QR Codes" },
    ],
    tips: [
      "Use Broadcast Channels when sending company-wide announcements without noisy replies.",
    ],
  },
  {
    id: "vid-pwa-offline",
    title: "PWA Offline Mode, Desktop Installation & Push Notifications",
    category: "PWA & Mobile",
    duration: "4:10",
    level: "Beginner",
    author: "Client Platform",
    views: "3.5k",
    date: "Aug 2026",
    summary:
      "Maximize productivity by installing RBTChat as a Progressive Web App (PWA). Includes offline cache syncing and native push notification setup.",
    tags: ["PWA", "Offline Sync", "Notifications"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
    chapters: [
      { time: "0:00", title: "Installing RBTChat on Desktop & Mobile" },
      { time: "1:20", title: "Enabling System Push Notifications" },
      { time: "2:45", title: "How Offline Background Sync Works" },
    ],
    tips: [
      "Keep notifications enabled to receive real-time mentions even when your browser tab is closed.",
    ],
  },
  {
    id: "vid-fintech-crypto",
    title: "Fintech Messaging & Cryptographic Token Transfers",
    category: "Fintech & Crypto",
    duration: "8:00",
    level: "Advanced",
    author: "Fintech Integrations",
    views: "4.1k",
    date: "Aug 2026",
    summary:
      "Explore peer-to-peer crypto transactions, multi-currency wallets, and instant transaction receipts built into encrypted chat streams.",
    tags: ["Crypto", "Bitcoin", "Rupee Transfers", "Fintech"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #3b0764 0%, #581c87 50%, #7e22ce 100%)",
    chapters: [
      { time: "0:00", title: "Linking Wallets & Supported Currencies" },
      { time: "2:30", title: "In-Chat Transaction Verification" },
      { time: "5:15", title: "Receipt Archiving & Ledger Export" },
    ],
    tips: [
      "Set daily transaction limits in Security Settings to protect your assets.",
    ],
  },
];

const CATEGORIES = [
  "All",
  "Getting Started",
  "AI & Automation",
  "Security & Privacy",
  "Groups & Channels",
  "PWA & Mobile",
  "Fintech & Crypto",
];

const GRADIENT_PRESETS = [
  { name: "Neon Purple", value: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)" },
  { name: "Magenta Glow", value: "linear-gradient(135deg, #4a044e 0%, #701a75 50%, #a21caf 100%)" },
  { name: "Emerald Cyber", value: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)" },
  { name: "Solar Amber", value: "linear-gradient(135deg, #7c2d12 0%, #9a3412 50%, #c2410c 100%)" },
  { name: "Midnight Navy", value: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)" },
  { name: "Electric Violet", value: "linear-gradient(135deg, #3b0764 0%, #581c87 50%, #7e22ce 100%)" },
];

const STORAGE_KEY = "rbtchat_knowledge_videos";

// Normalize video link to standard embed URL
function normalizeVideoUrl(url) {
  if (!url) return "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1";
  if (url.includes("youtube.com/watch?v=")) {
    const videoId = url.split("v=")[1]?.split("&")[0];
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
  }
  if (url.includes("youtu.be/")) {
    const videoId = url.split("youtu.be/")[1]?.split("?")[0];
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
  }
  return url;
}

export default function KnowledgeVideos() {
  const { showToast, confirm } = useToast();

  // Persistent State for Videos CRUD
  const [videos, setVideos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Failed loading videos:", e);
    }
    return DEFAULT_KNOWLEDGE_VIDEOS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
    } catch (e) {
      console.warn("Failed saving videos:", e);
    }
  }, [videos]);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState(null);

  // CRUD Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    category: "Getting Started",
    duration: "5:00",
    level: "Beginner",
    author: "RBTChat Creator",
    videoUrl: "",
    summary: "",
    tags: "",
    posterGradient: GRADIENT_PRESETS[0].value,
  });

  const openUploadModal = () => {
    setEditingVideo(null);
    setFormData({
      title: "",
      category: "Getting Started",
      duration: "5:00",
      level: "Beginner",
      author: "RBTChat Creator",
      videoUrl: "",
      summary: "",
      tags: "Tutorial, Guides",
      posterGradient: GRADIENT_PRESETS[0].value,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (video, e) => {
    e.stopPropagation();
    setEditingVideo(video);
    setFormData({
      title: video.title || "",
      category: video.category || "Getting Started",
      duration: video.duration || "5:00",
      level: video.level || "Beginner",
      author: video.author || "RBTChat Creator",
      videoUrl: video.videoUrl || "",
      summary: video.summary || "",
      tags: Array.isArray(video.tags) ? video.tags.join(", ") : "",
      posterGradient: video.posterGradient || GRADIENT_PRESETS[0].value,
    });
    setIsModalOpen(true);
  };

  const handleDeleteVideo = async (videoId, e) => {
    e.stopPropagation();
    const confirmed = await confirm({
      title: "Delete Knowledge Video?",
      message: "Are you sure you want to remove this video tutorial from the library?",
      confirmLabel: "Delete Video",
      danger: true,
    });

    if (confirmed) {
      setVideos((prev) => prev.filter((v) => v.id !== videoId));
      if (activeVideo?.id === videoId) setActiveVideo(null);
      showToast?.("Video deleted successfully from the library.", "success");
    }
  };

  const handleSaveVideo = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast?.("Please provide a video title.", "warning");
      return;
    }

    const tagsArray = formData.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const embedUrl = normalizeVideoUrl(formData.videoUrl);

    if (editingVideo) {
      // Update existing video
      setVideos((prev) =>
        prev.map((v) =>
          v.id === editingVideo.id
            ? {
                ...v,
                title: formData.title,
                category: formData.category,
                duration: formData.duration || "5:00",
                level: formData.level,
                author: formData.author,
                videoUrl: embedUrl,
                summary: formData.summary,
                tags: tagsArray.length > 0 ? tagsArray : ["Guide"],
                posterGradient: formData.posterGradient,
              }
            : v
        )
      );
      showToast?.("Video updated successfully!", "success");
    } else {
      // Create new video
      const newVideo = {
        id: `vid-${Date.now()}`,
        title: formData.title,
        category: formData.category,
        duration: formData.duration || "5:00",
        level: formData.level,
        featured: false,
        author: formData.author || "RBTChat Creator",
        views: "1.0k",
        date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        summary: formData.summary || "Comprehensive tutorial for RBTChat users.",
        tags: tagsArray.length > 0 ? tagsArray : ["Tutorial", "RBTChat"],
        videoUrl: embedUrl,
        posterGradient: formData.posterGradient,
        chapters: [
          { time: "0:00", title: "Introduction & Overview" },
          { time: "2:00", title: "Core Walkthrough & Demonstration" },
          { time: "4:00", title: "Summary & Pro Tips" },
        ],
        tips: ["Practice along with the video in your own RBTChat workspace."],
      };

      setVideos((prev) => [newVideo, ...prev]);
      showToast?.("New video uploaded successfully!", "success");
    }

    setIsModalOpen(false);
  };

  // Filtered Videos calculation
  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const matchCategory =
        selectedCategory === "All" || video.category === selectedCategory;
      const matchLevel = selectedLevel === "All" || video.level === selectedLevel;
      const matchSearch =
        !searchQuery.trim() ||
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchCategory && matchLevel && matchSearch;
    });
  }, [videos, selectedCategory, selectedLevel, searchQuery]);

  return (
    <div className="knowledge-page">
      {/* ── Hero Section ────────────────────────────────────────────── */}
      <section className="knowledge-hero">
        <div className="knowledge-hero-content">
          <div className="knowledge-badge-pill">
            <span>📹</span>
            <span>Video Learning Hub</span>
          </div>
          <h1>Knowledgeable Videos &amp; Masterclasses</h1>
          <p>
            Master RBTChat with curated video tutorials, live workflow demonstrations,
            security guides, and cryptocurrency walkthroughs.
          </p>
        </div>

        <div className="knowledge-hero-actions">
          <button
            type="button"
            className="knowledge-upload-btn"
            onClick={openUploadModal}
          >
            <span>+ Upload New Video</span>
          </button>
        </div>
      </section>

      {/* ── Search & Filter Controls ─────────────────────────────────── */}
      <section className="knowledge-controls">
        <div className="knowledge-search-bar">
          <span className="knowledge-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search tutorials, topics, crypto, AI workflows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="knowledge-clear-search"
              onClick={() => setSearchQuery("")}
            >
              ✕
            </button>
          )}
        </div>

        <div className="knowledge-filters-row">
          <div className="knowledge-category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`knowledge-filter-pill ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="knowledge-level-selector">
            <label>Difficulty:</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </section>

      {/* ── Video Grid ──────────────────────────────────────────────── */}
      <section className="knowledge-grid-section">
        <div className="knowledge-grid-header">
          <h2>
            Available Videos <span>({filteredVideos.length})</span>
          </h2>
        </div>

        {filteredVideos.length === 0 ? (
          <div className="knowledge-empty-state">
            <div className="empty-icon">📹</div>
            <h3>No Videos Found</h3>
            <p>Try adjusting your search query, difficulty level, or category filter.</p>
            <button
              type="button"
              className="knowledge-reset-btn"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedLevel("All");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="knowledge-videos-grid">
            {filteredVideos.map((video) => (
              <article
                key={video.id}
                className="knowledge-video-card"
                onClick={() => setActiveVideo(video)}
              >
                {/* Poster / Thumbnail Header */}
                <div
                  className="knowledge-card-poster"
                  style={{ background: video.posterGradient }}
                >
                  <div className="poster-top-badges">
                    <span className={`level-badge level-${video.level.toLowerCase()}`}>
                      {video.level}
                    </span>
                    <span className="duration-badge">⏱️ {video.duration}</span>
                  </div>

                  <div className="poster-play-button">
                    <span>▶</span>
                  </div>

                  {/* Card CRUD Actions */}
                  <div className="card-crud-actions">
                    <button
                      type="button"
                      className="card-action-btn edit-btn"
                      onClick={(e) => openEditModal(video, e)}
                      title="Edit Video"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      className="card-action-btn delete-btn"
                      onClick={(e) => handleDeleteVideo(video.id, e)}
                      title="Delete Video"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Card Content */}
                <div className="knowledge-card-body">
                  <span className="card-category">{video.category}</span>
                  <h3 className="card-title">{video.title}</h3>
                  <p className="card-summary">{video.summary}</p>

                  <div className="card-tags">
                    {video.tags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="card-footer">
                    <span className="card-author">👤 {video.author}</span>
                    <span className="card-views">👁️ {video.views}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ── Active Video Player Modal ───────────────────────────────── */}
      {activeVideo && (
        <div
          className="knowledge-player-modal-backdrop"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="knowledge-player-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="player-modal-header">
              <div className="player-title-box">
                <span className="player-category">{activeVideo.category}</span>
                <h2>{activeVideo.title}</h2>
              </div>

              <button
                type="button"
                className="player-close-btn"
                onClick={() => setActiveVideo(null)}
                aria-label="Close Video Player"
              >
                ✕
              </button>
            </div>

            {/* Video Stream Iframe */}
            <div className="player-iframe-container">
              <iframe
                src={activeVideo.videoUrl}
                title={activeVideo.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Video Metadata & Chapters */}
            <div className="player-modal-details">
              <div className="player-left-meta">
                <h3>About this Tutorial</h3>
                <p>{activeVideo.summary}</p>

                {activeVideo.tips && activeVideo.tips.length > 0 && (
                  <div className="player-tips-box">
                    <strong>💡 Pro Tips:</strong>
                    <ul>
                      {activeVideo.tips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {activeVideo.chapters && activeVideo.chapters.length > 0 && (
                <div className="player-right-chapters">
                  <h3>⏱️ Video Chapters</h3>
                  <div className="chapters-list">
                    {activeVideo.chapters.map((ch, idx) => (
                      <div key={idx} className="chapter-item">
                        <span className="chapter-time">{ch.time}</span>
                        <span className="chapter-title">{ch.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Upload / Edit Video Modal ──────────────────────────────── */}
      {isModalOpen && (
        <div
          className="knowledge-player-modal-backdrop"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="knowledge-crud-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="player-modal-header">
              <h2>{editingVideo ? "Edit Knowledge Video" : "Upload New Knowledge Video"}</h2>
              <button
                type="button"
                className="player-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form className="knowledge-crud-form" onSubmit={handleSaveVideo}>
              <div className="form-group">
                <label>Video Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Mastering RBTChat AI Assistant"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Difficulty Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Video Duration</label>
                  <input
                    type="text"
                    placeholder="e.g., 6:45"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Author / Presenter</label>
                  <input
                    type="text"
                    placeholder="e.g., RBTChat Core Team"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Video Embed or YouTube URL</label>
                <input
                  type="url"
                  placeholder="e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Summary &amp; Description</label>
                <textarea
                  rows="3"
                  placeholder="Provide an overview of what viewers will learn in this session..."
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Tags (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g., AI, Automation, Productivity"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Card Poster Theme Gradient</label>
                <div className="gradient-presets-picker">
                  {GRADIENT_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      className={`gradient-preset-btn ${formData.posterGradient === preset.value ? "selected" : ""}`}
                      style={{ background: preset.value }}
                      onClick={() => setFormData({ ...formData, posterGradient: preset.value })}
                      title={preset.name}
                    />
                  ))}
                </div>
              </div>

              <div className="form-actions-row">
                <button
                  type="button"
                  className="form-cancel-btn"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="form-submit-btn">
                  {editingVideo ? "💾 Save Changes" : "🚀 Upload Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
