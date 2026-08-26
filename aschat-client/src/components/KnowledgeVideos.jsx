import React, { useState, useMemo, useEffect } from "react";
import "./KnowledgeVideos.css";
import { useToast } from "../context/ToastContext";

// ─── Curated Knowledgeable Videos Data ───────────────────────────────────────
const KNOWLEDGE_VIDEOS = [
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
    id: "vid-pwa-standalone",
    title: "Installing RBTChat as a Standalone PWA Desktop & Mobile App",
    category: "App Install",
    duration: "3:40",
    level: "Beginner",
    author: "Client Platform",
    views: "4.1k",
    date: "Aug 2026",
    summary:
      "How to install RBTChat on Windows, macOS, Android, and iOS as a standalone native-like app with offline support and background push notifications.",
    tags: ["PWA", "Mobile App", "Desktop App"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)",
    chapters: [
      { time: "0:00", title: "1-Click Chrome/Edge Installation" },
      { time: "1:20", title: "Installing on iOS Safari via Share Sheet" },
      { time: "2:30", title: "Enabling System Push Notifications" },
    ],
    tips: [
      "Standalone PWAs run in their own dedicated window and launch faster than standard browser tabs.",
    ],
  },
  {
    id: "vid-analytics-dashboard",
    title: "Understanding Real-Time Business Analytics & Metrics",
    category: "Analytics & Growth",
    duration: "8:10",
    level: "Advanced",
    author: "Data Analytics",
    views: "1.7k",
    date: "Aug 2026",
    summary:
      "Unlock insights from your live workspace metrics: peak active messaging hours, user growth trends, conversion funnels, and revenue forecasting.",
    tags: ["Analytics", "Business Metrics", "Insights"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #134e4a 0%, #115e59 50%, #0f766e 100%)",
    chapters: [
      { time: "0:00", title: "Metrics Overview & Date Filtering" },
      { time: "2:40", title: "Peak Activity Hours Heatmap" },
      { time: "5:10", title: "Funnel Analysis & Revenue Forecasts" },
    ],
    tips: [
      "Filter by timeframe (7D, 30D, 90D) to spot shifts in customer messaging volume.",
    ],
  },
  {
    id: "vid-voice-video-calling",
    title: "HD Voice & Video Calls with Screen Sharing",
    category: "Getting Started",
    duration: "4:30",
    level: "Beginner",
    author: "Media Engineering",
    views: "2.1k",
    date: "Aug 2026",
    summary:
      "How to initiate ultra-low latency 1-on-1 audio and video calls, switch cameras, toggle mute, and share screens during collaborative reviews.",
    tags: ["Calling", "Video", "Screen Share"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #581c87 0%, #6b21a8 50%, #7e22ce 100%)",
    chapters: [
      { time: "0:00", title: "Initiating Voice & Video Calls" },
      { time: "1:40", title: "Camera & Microphone Settings" },
      { time: "3:00", title: "Screen Sharing & Presentation Mode" },
    ],
    tips: [
      "Check Video & Voice settings under Settings to select your preferred high-definition webcam.",
    ],
  },
  {
    id: "vid-custom-branding",
    title: "Multi-Tenant Branding & Custom Domain Setup",
    category: "Analytics & Growth",
    duration: "6:15",
    level: "Intermediate",
    author: "Enterprise Ops",
    views: "1.5k",
    date: "Aug 2026",
    summary:
      "Customize app logos, workspace names, hero banners, and connect your own custom domain for a unified brand experience.",
    tags: ["Custom Domain", "White Label", "Branding"],
    videoUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1",
    posterGradient: "linear-gradient(135deg, #831843 0%, #9d174d 50%, #be185d 100%)",
    chapters: [
      { time: "0:00", title: "Customizing Logo & App Name" },
      { time: "2:15", title: "DNS CNAME Configuration" },
      { time: "4:30", title: "SSL Certificate Validation" },
    ],
    tips: [
      "Changes to branding update live instantly across landing pages, app headers, and PWA manifests.",
    ],
  },
];

const CATEGORIES = [
  "All",
  "Getting Started",
  "AI & Automation",
  "Security & Privacy",
  "Groups & Channels",
  "App Install",
  "Analytics & Growth",
];

const WATCHLIST_STORAGE_KEY = "rbtchat_watched_videos";
const BOOKMARK_STORAGE_KEY = "rbtchat_saved_videos";

export default function KnowledgeVideos({ currentUser, onOpenChats, onNavigate }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideoModal, setActiveVideoModal] = useState(null);
  const [watchedVideos, setWatchedVideos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WATCHLIST_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [savedVideos, setSavedVideos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const toast = useToast();

  const toggleWatched = (videoId, e) => {
    e?.stopPropagation();
    setWatchedVideos((prev) => {
      const next = prev.includes(videoId)
        ? prev.filter((id) => id !== videoId)
        : [...prev, videoId];
      try {
        localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      if (!prev.includes(videoId)) {
        toast.success("Video marked as completed! Keep up the learning.", "Progress Updated");
      }
      return next;
    });
  };

  const toggleSaved = (videoId, e) => {
    e?.stopPropagation();
    setSavedVideos((prev) => {
      const next = prev.includes(videoId)
        ? prev.filter((id) => id !== videoId)
        : [...prev, videoId];
      try {
        localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      if (!prev.includes(videoId)) {
        toast.info("Video added to your Watch Later list.", "Saved to Watchlist");
      } else {
        toast.info("Video removed from Watchlist.", "Removed");
      }
      return next;
    });
  };

  const filteredVideos = useMemo(() => {
    return KNOWLEDGE_VIDEOS.filter((vid) => {
      const matchesCategory =
        selectedCategory === "All" || vid.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        vid.title.toLowerCase().includes(q) ||
        vid.summary.toLowerCase().includes(q) ||
        vid.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const featuredVideo = useMemo(() => {
    return KNOWLEDGE_VIDEOS.find((v) => v.featured) || KNOWLEDGE_VIDEOS[0];
  }, []);

  const progressPercent = Math.round(
    (watchedVideos.length / KNOWLEDGE_VIDEOS.length) * 100
  );

  return (
    <div className="knowledge-page">
      {/* ── Header Hero Section ─────────────────────────────── */}
      <section className="knowledge-hero">
        <div className="knowledge-hero-content">
          <div className="knowledge-badge-pill">
            <span className="knowledge-sparkle">✨</span>
            <span>LEARNING HUB &amp; MASTERCLASSES</span>
          </div>

          <h1 className="knowledge-hero-title">
            Knowledgeable Videos
          </h1>
          <p className="knowledge-hero-desc">
            Explore step-by-step masterclasses, AI prompt workflows, enterprise encryption setups, and workspace growth strategies designed for power users.
          </p>

          {/* Search Bar */}
          <div className="knowledge-search-wrap">
            <svg
              className="knowledge-search-icon"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="knowledge-search-input"
              placeholder="Search tutorials, AI features, security, groups, PWA..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="knowledge-search-clear"
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Learning Stats Card */}
        <div className="knowledge-stats-card">
          <div className="knowledge-stat-item">
            <span className="knowledge-stat-num">{KNOWLEDGE_VIDEOS.length}</span>
            <span className="knowledge-stat-lbl">Masterclasses</span>
          </div>
          <div className="knowledge-stat-divider" />
          <div className="knowledge-stat-item">
            <span className="knowledge-stat-num">45+</span>
            <span className="knowledge-stat-lbl">Minutes of Training</span>
          </div>
          <div className="knowledge-stat-divider" />
          <div className="knowledge-stat-item">
            <span className="knowledge-stat-num">{watchedVideos.length}</span>
            <span className="knowledge-stat-lbl">Completed</span>
          </div>

          <div className="knowledge-progress-box">
            <div className="knowledge-progress-top">
              <span>Course Completion</span>
              <strong>{progressPercent}%</strong>
            </div>
            <div className="knowledge-progress-bar">
              <div
                className="knowledge-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured Spotlight Video Banner ─────────────────── */}
      {!searchQuery && selectedCategory === "All" && featuredVideo && (
        <section className="knowledge-spotlight" onClick={() => setActiveVideoModal(featuredVideo)}>
          <div
            className="knowledge-spotlight-poster"
            style={{ background: featuredVideo.posterGradient }}
          >
            <div className="knowledge-play-glow-btn">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>
            <div className="knowledge-duration-pill">{featuredVideo.duration}</div>
          </div>

          <div className="knowledge-spotlight-info">
            <div className="knowledge-spotlight-top">
              <span className="knowledge-badge-featured">⭐ FEATURED MASTERCLASS</span>
              <span className="knowledge-level-badge">{featuredVideo.level}</span>
            </div>

            <h2 className="knowledge-spotlight-title">{featuredVideo.title}</h2>
            <p className="knowledge-spotlight-desc">{featuredVideo.summary}</p>

            <div className="knowledge-spotlight-footer">
              <div className="knowledge-author-block">
                <div className="knowledge-author-avatar">RB</div>
                <div>
                  <strong>{featuredVideo.author}</strong>
                  <span>{featuredVideo.views} views • {featuredVideo.date}</span>
                </div>
              </div>

              <button
                type="button"
                className="knowledge-watch-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveVideoModal(featuredVideo);
                }}
              >
                <span>Watch Masterclass</span>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── Category Filter Pills ───────────────────────────── */}
      <section className="knowledge-categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`knowledge-cat-btn ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </section>

      {/* ── Video Grid ──────────────────────────────────────── */}
      <section className="knowledge-grid-section">
        <div className="knowledge-grid-header">
          <h3>
            {selectedCategory === "All" ? "All Video Tutorials" : selectedCategory}
            <span className="knowledge-count-badge">({filteredVideos.length})</span>
          </h3>
        </div>

        {filteredVideos.length === 0 ? (
          <div className="knowledge-empty-state">
            <div className="knowledge-empty-icon">🎬</div>
            <h4>No video tutorials found</h4>
            <p>Try searching for a different keyword or choose another category.</p>
            <button
              type="button"
              className="knowledge-reset-btn"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="knowledge-video-grid">
            {filteredVideos.map((video) => {
              const isWatched = watchedVideos.includes(video.id);
              const isSaved = savedVideos.includes(video.id);

              return (
                <div
                  key={video.id}
                  className={`knowledge-video-card ${isWatched ? "is-watched" : ""}`}
                  onClick={() => setActiveVideoModal(video)}
                >
                  {/* Thumbnail Banner */}
                  <div
                    className="knowledge-card-thumb"
                    style={{ background: video.posterGradient }}
                  >
                    <div className="knowledge-card-play">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    </div>

                    <span className="knowledge-card-duration">{video.duration}</span>

                    <button
                      type="button"
                      className={`knowledge-card-bookmark ${isSaved ? "saved" : ""}`}
                      title={isSaved ? "Saved to Watchlist" : "Save for later"}
                      onClick={(e) => toggleSaved(video.id, e)}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                    </button>

                    {isWatched && (
                      <span className="knowledge-card-watched-badge">✓ Watched</span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="knowledge-card-body">
                    <div className="knowledge-card-meta">
                      <span className="knowledge-card-category">{video.category}</span>
                      <span className="knowledge-card-level">{video.level}</span>
                    </div>

                    <h4 className="knowledge-card-title">{video.title}</h4>
                    <p className="knowledge-card-desc">{video.summary}</p>

                    {/* Card Tags */}
                    <div className="knowledge-card-tags">
                      {video.tags.map((tag) => (
                        <span key={tag} className="knowledge-tag-chip">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Card Footer */}
                    <div className="knowledge-card-footer">
                      <div className="knowledge-card-author">
                        <span>{video.author}</span>
                        <small>{video.views} views</small>
                      </div>

                      <button
                        type="button"
                        className={`knowledge-check-btn ${isWatched ? "completed" : ""}`}
                        title={isWatched ? "Mark as uncompleted" : "Mark as completed"}
                        onClick={(e) => toggleWatched(video.id, e)}
                      >
                        {isWatched ? "✓ Done" : "Mark Done"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Interactive Video Player Modal ──────────────────── */}
      {activeVideoModal && (
        <div className="knowledge-modal-backdrop" onClick={() => setActiveVideoModal(null)}>
          <div
            className="knowledge-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="knowledge-modal-header">
              <div className="knowledge-modal-meta">
                <span className="knowledge-modal-badge">{activeVideoModal.category}</span>
                <span className="knowledge-modal-level">{activeVideoModal.level}</span>
              </div>

              <button
                type="button"
                className="knowledge-modal-close"
                onClick={() => setActiveVideoModal(null)}
                aria-label="Close video player"
              >
                ✕
              </button>
            </div>

            {/* Video Player Display */}
            <div className="knowledge-player-container">
              <div
                className="knowledge-player-mock"
                style={{ background: activeVideoModal.posterGradient }}
              >
                <div className="knowledge-player-overlay">
                  <div className="knowledge-player-big-play">
                    <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                  <h3 className="knowledge-player-banner-title">{activeVideoModal.title}</h3>
                  <p className="knowledge-player-banner-sub">
                    Duration: {activeVideoModal.duration} • Presented by {activeVideoModal.author}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Content Info */}
            <div className="knowledge-modal-content">
              <div className="knowledge-modal-actions-bar">
                <button
                  type="button"
                  className={`knowledge-modal-action-btn ${watchedVideos.includes(activeVideoModal.id) ? "active" : ""}`}
                  onClick={(e) => toggleWatched(activeVideoModal.id, e)}
                >
                  <span>{watchedVideos.includes(activeVideoModal.id) ? "✓ Completed" : "Mark as Completed"}</span>
                </button>

                <button
                  type="button"
                  className={`knowledge-modal-action-btn ${savedVideos.includes(activeVideoModal.id) ? "active" : ""}`}
                  onClick={(e) => toggleSaved(activeVideoModal.id, e)}
                >
                  <span>{savedVideos.includes(activeVideoModal.id) ? "★ Saved to Watchlist" : "☆ Save to Watchlist"}</span>
                </button>
              </div>

              <h2 className="knowledge-modal-title">{activeVideoModal.title}</h2>
              <p className="knowledge-modal-desc">{activeVideoModal.summary}</p>

              {/* Chapters & Timestamps */}
              {activeVideoModal.chapters && activeVideoModal.chapters.length > 0 && (
                <div className="knowledge-chapters-section">
                  <h4 className="knowledge-section-subtitle">📑 Chapters &amp; Key Timestamps</h4>
                  <div className="knowledge-chapters-list">
                    {activeVideoModal.chapters.map((ch, idx) => (
                      <div key={idx} className="knowledge-chapter-item">
                        <span className="knowledge-chapter-time">{ch.time}</span>
                        <span className="knowledge-chapter-title">{ch.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pro Tips */}
              {activeVideoModal.tips && activeVideoModal.tips.length > 0 && (
                <div className="knowledge-tips-section">
                  <h4 className="knowledge-section-subtitle">💡 Pro Tips &amp; Key Takeaways</h4>
                  <ul className="knowledge-tips-list">
                    {activeVideoModal.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
