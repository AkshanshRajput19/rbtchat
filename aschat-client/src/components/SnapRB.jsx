import { useState, useRef, useEffect, useCallback } from "react";
import DynamicHomeWallpaper from "./DynamicHomeWallpaper";
import "./SnapRB.css";

const AR_FILTERS = [
  { id: "normal", name: "Original", css: "none", icon: "✨" },
  { id: "cyberpunk", name: "Cyber Neon", css: "hue-rotate(290deg) contrast(1.4) saturate(1.8)", icon: "⚡" },
  { id: "hologram", name: "Holo Laser", css: "hue-rotate(180deg) saturate(2) brightness(1.1)", icon: "🔮" },
  { id: "gold", name: "Crypto Gold", css: "sepia(0.8) saturate(2.5) contrast(1.2)", icon: "💰" },
  { id: "noir", name: "Pink Noir", css: "grayscale(1) contrast(1.5) drop-shadow(0 0 10px #ec4899)", icon: "🕶️" },
  { id: "vapor", name: "Vaporwave", css: "hue-rotate(330deg) contrast(1.3) brightness(1.1)", icon: "🌆" },
];

const SAMPLE_STORIES = [
  {
    id: "st_1",
    user: "Cyber_Knight",
    avatar: "⚡",
    caption: "Quantum node synced at 100Gbps 🚀",
    time: "2m ago",
    filter: "Cyber Neon",
    likes: 42,
    gradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
  },
  {
    id: "st_2",
    user: "Aria_Crypto",
    avatar: "💎",
    caption: "Bitcoin & Rupee arbitrage wave hit! 📈",
    time: "15m ago",
    filter: "Crypto Gold",
    likes: 89,
    gradient: "linear-gradient(135deg, #06b6d4, #3b82f6)",
  },
  {
    id: "st_3",
    user: "Dev_Neo",
    avatar: "🔮",
    caption: "Building next-gen AI with SnapRB 📷",
    time: "1h ago",
    filter: "Holo Laser",
    likes: 124,
    gradient: "linear-gradient(135deg, #f59e0b, #ec4899)",
  },
];

export default function SnapRB({ onOpenChats, onNavigate, currentUser, onToggleSidebar, isSidebarOpen }) {
  const [isSnapRBOpen, setIsSnapRBOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("camera"); // camera | stories | gallery
  const [selectedFilter, setSelectedFilter] = useState("cyberpunk");
  const [cameraStatus, setCameraStatus] = useState("idle"); // idle | loading | active | fallback | unsupported
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [capturedSnaps, setCapturedSnaps] = useState([]);
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [snapText, setSnapText] = useState("");
  const [flashAnimation, setFlashAnimation] = useState(false);
  const [previewSnapModal, setPreviewSnapModal] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // App Launcher Dock Items (Top 5 Core Apps)
  const DOCK_APPS = [
    {
      id: "snaprb",
      name: "SnapRB",
      type: "custom_app",
      iconSrc: "/snaprb-logo.png",
      badge: "App",
      color: "linear-gradient(135deg, #facc15 0%, #ca8a04 100%)",
      glowColor: "rgba(250, 204, 21, 0.45)",
    },
    {
      id: "chats",
      name: "Chats",
      action: () => onOpenChats?.(),
      iconEmoji: "💬",
      badge: "Core",
      color: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
      glowColor: "rgba(59, 130, 246, 0.45)",
    },
    {
      id: "ai",
      name: "AI Studio",
      action: () => onNavigate?.("ai"),
      iconEmoji: "✨",
      badge: "AI",
      color: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
      glowColor: "rgba(139, 92, 246, 0.45)",
    },
    {
      id: "live-sessions",
      name: "Live Meetings",
      action: () => onNavigate?.("live-sessions"),
      iconEmoji: "📹",
      badge: "Meet",
      color: "linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)",
      glowColor: "rgba(6, 182, 212, 0.45)",
    },
    {
      id: "dashboard",
      name: "Dashboard",
      action: () => onNavigate?.("dashboard"),
      iconEmoji: "📊",
      badge: "Stats",
      color: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
      glowColor: "rgba(37, 99, 235, 0.45)",
    },
    {
      id: "wallet",
      name: "Wallet",
      action: () => onNavigate?.("wallet"),
      iconEmoji: "👛",
      badge: "Credits",
      color: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
      glowColor: "rgba(37, 99, 235, 0.45)",
    },
    {
      id: "subscription",
      name: "Plans",
      action: () => onNavigate?.("subscription"),
      iconEmoji: "💳",
      badge: "Pro",
      color: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      glowColor: "rgba(16, 185, 129, 0.45)",
    },
    {
      id: "refer",
      name: "Refer",
      action: () => onNavigate?.("refer"),
      iconEmoji: "🎁",
      badge: "Earn",
      color: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      glowColor: "rgba(245, 158, 11, 0.45)",
    },
    {
      id: "videos",
      name: "Videos",
      action: () => onNavigate?.("videos"),
      iconEmoji: "🎥",
      badge: "Learn",
      color: "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
      glowColor: "rgba(236, 72, 153, 0.45)",
    },
    {
      id: "events",
      name: "Events",
      action: () => onNavigate?.("events"),
      iconEmoji: "📅",
      badge: "Event",
      color: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
      glowColor: "rgba(99, 102, 241, 0.45)",
    },
    {
      id: "news",
      name: "News",
      action: () => onNavigate?.("news"),
      iconEmoji: "📰",
      badge: "Feed",
      color: "linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)",
      glowColor: "rgba(20, 184, 166, 0.45)",
    },
    {
      id: "tickets",
      name: "Support",
      action: () => onNavigate?.("tickets"),
      iconEmoji: "🎫",
      badge: "Help",
      color: "linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)",
      glowColor: "rgba(244, 63, 94, 0.45)",
    },
  ];

  // Stop camera stream tracks cleanly and immediately
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {
          console.warn("Track stop error:", e);
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setCameraStatus("idle");
  }, []);

  // Start camera with clean error handling and fast hardware handshake
  const startCamera = useCallback(async () => {
    setCameraStatus("loading");
    setCameraError(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraStatus("unsupported");
        setCameraError("Camera device access is not supported on this browser.");
        return;
      }

      // Stop any existing stream first
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280, max: 1920 },
          height: { ideal: 720, max: 1080 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.warn("Video autoplay notice:", playErr);
        }
      }

      setCameraStatus("active");
      setIsCameraActive(true);
    } catch (err) {
      console.warn("Camera hardware access fallback:", err);
      setCameraStatus("fallback");
      setCameraError(
        err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
          ? "Camera permission was not granted. You can use Cyber Simulation Mode or click Re-connect below."
          : "Camera is currently busy or disconnected. Cyber Simulation Mode is active."
      );
      setIsCameraActive(false);
    }
  }, []);

  // Connect video element ref if it mounts while stream is already ready
  useEffect(() => {
    if (isCameraActive && streamRef.current && videoRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch(() => {});
      }
    }
  }, [isCameraActive, isSnapRBOpen]);

  // Manage camera lifecycle strictly based on app open/close state & tab
  useEffect(() => {
    if (isSnapRBOpen && activeTab === "camera") {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isSnapRBOpen, activeTab, startCamera, stopCamera]);

  // Real Canvas High-Resolution Snap Capture
  const takeSnap = () => {
    setFlashAnimation(true);
    setTimeout(() => setFlashAnimation(false), 300);

    let photoUrl = null;
    if (isCameraActive && videoRef.current && videoRef.current.videoWidth > 0) {
      try {
        const video = videoRef.current;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 720;
        const ctx = canvas.getContext("2d");

        // Mirror horizontally
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);

        // Apply selected filter to canvas
        const activeFilterObj = AR_FILTERS.find((f) => f.id === selectedFilter);
        if (activeFilterObj && activeFilterObj.css !== "none") {
          ctx.filter = activeFilterObj.css;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        photoUrl = canvas.toDataURL("image/jpeg", 0.92);
      } catch (err) {
        console.warn("Canvas snap capture error:", err);
      }
    }

    const activeFilterObj = AR_FILTERS.find((f) => f.id === selectedFilter);
    const newSnap = {
      id: `snap_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      filter: activeFilterObj?.name || "Original",
      caption: snapText || "⚡ Captured on SnapRB",
      image: photoUrl,
      gradient: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)",
      likes: 1,
    };

    setCapturedSnaps((prev) => [newSnap, ...prev]);
    setSnapText("");
  };

  const handleAppLaunch = (app) => {
    if (app.id === "snaprb") {
      setIsSnapRBOpen(true);
    } else if (app.action) {
      app.action();
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    if (!query) return;

    if (query.includes("snap") || query.includes("cam") || query.includes("photo")) {
      setIsSnapRBOpen(true);
    } else if (query.includes("chat") || query.includes("msg") || query.includes("inbox")) {
      onOpenChats?.();
    } else if (query.includes("ai") || query.includes("bot") || query.includes("gpt")) {
      onNavigate?.("ai");
    } else if (query.includes("dash") || query.includes("stat") || query.includes("admin")) {
      onNavigate?.("dashboard");
    } else if (query.includes("user") || query.includes("member")) {
      onNavigate?.("users");
    } else if (query.includes("plan") || query.includes("sub") || query.includes("price")) {
      onNavigate?.("subscription");
    } else {
      onNavigate?.("ai");
    }
  };

  const filteredApps = searchQuery
    ? DOCK_APPS.filter((a) => a.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : DOCK_APPS;

  return (
    <div className="home-os-wrapper">
      {/* Static 16K Ultra-HD Mountain Landscape Wallpaper */}
      <DynamicHomeWallpaper />

      {/* Top-Right 3-Dots Menu Button */}
      <div className="home-top-bar">
        <button
          type="button"
          className="home-3dots-btn"
          onClick={onToggleSidebar}
          aria-label="Open Sidebar & Navigation"
          title="Open Dashboard & Navigation (⋮)"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <circle cx="12" cy="5" r="2.2" />
            <circle cx="12" cy="12" r="2.2" />
            <circle cx="12" cy="19" r="2.2" />
          </svg>
        </button>
      </div>

      {/* Main Home Desktop Surface */}
      <main className="home-desktop-surface">
        {/* App Launcher Grid (Mobile / iPadOS Emulator Style) */}
        <section className="home-apps-dock" aria-label="Apps Grid">
          {DOCK_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              className="home-app-tile"
              onClick={() => handleAppLaunch(app)}
              title={`Launch ${app.name}`}
            >
              <div
                className="home-app-icon-wrapper"
                style={{
                  background: app.id === "snaprb" ? undefined : app.color,
                  boxShadow: app.id === "snaprb" ? "0 12px 32px rgba(250, 204, 21, 0.55)" : `0 10px 26px ${app.glowColor || 'rgba(0,0,0,0.4)'}`,
                }}
              >
                {app.iconSrc ? (
                  <img src={app.iconSrc} alt={app.name} className="home-app-custom-icon" />
                ) : (
                  <span className="home-app-emoji-icon">{app.iconEmoji}</span>
                )}
              </div>
              <span className="home-app-label">{app.name}</span>
            </button>
          ))}
        </section>
      </main>

      {/* SnapRB Cyber Studio App Modal (Opens ONLY on user click) */}
      {isSnapRBOpen && (
        <div
          className="snaprb-app-modal-backdrop"
          onClick={() => {
            stopCamera();
            setIsSnapRBOpen(false);
          }}
        >
          <div className="snaprb-app-modal-window" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <header className="snaprb-header">
              <div className="snaprb-brand-title">
                <img src="/snaprb-logo.png" alt="SnapRB Logo" className="snaprb-app-logo" />
                <div className="snaprb-title-text">
                  <h1>SnapRB</h1>
                  <span className="snaprb-tagline">3D Instant Camera &amp; Snap Studio</span>
                </div>
              </div>

              <div className="snaprb-header-right">
                <div className="snaprb-status-badge">
                  <span className="snaprb-pulse-dot" />
                  <strong>{isCameraActive ? "LIVE CAMERA" : "STUDIO ACTIVE"}</strong>
                </div>

                <button
                  type="button"
                  className="snaprb-close-window-btn"
                  onClick={() => {
                    stopCamera();
                    setIsSnapRBOpen(false);
                  }}
                  title="Close SnapRB (Camera turns off)"
                  aria-label="Close SnapRB"
                >
                  ✕
                </button>
              </div>
            </header>

            {/* Navigation Tabs */}
            <nav className="snaprb-tabs-row">
              <button
                className={`snaprb-tab-btn ${activeTab === "camera" ? "active" : ""}`}
                onClick={() => setActiveTab("camera")}
              >
                📷 Instant Studio
              </button>
              <button
                className={`snaprb-tab-btn ${activeTab === "stories" ? "active" : ""}`}
                onClick={() => setActiveTab("stories")}
              >
                🔥 Ephemeral Stories
              </button>
              <button
                className={`snaprb-tab-btn ${activeTab === "gallery" ? "active" : ""}`}
                onClick={() => setActiveTab("gallery")}
              >
                ✨ My Snaps ({capturedSnaps.length})
              </button>
            </nav>

            {/* Camera Viewfinder & Controls */}
            {activeTab === "camera" && (
              <div className="snaprb-studio-layout">
                <div className="snaprb-viewfinder-card">
                  <div className={`snaprb-camera-viewport ${flashAnimation ? "snap-flash" : ""}`}>
                    {/* Active Live Video Element */}
                    <video
                      ref={videoRef}
                      className={`snaprb-video-stream ${isCameraActive ? "is-playing" : "is-hidden"}`}
                      style={{
                        filter: AR_FILTERS.find((f) => f.id === selectedFilter)?.css || "none",
                      }}
                      autoPlay
                      playsInline
                      muted
                      onPlaying={() => {
                        setCameraStatus("active");
                        setIsCameraActive(true);
                      }}
                    />

                    {/* Camera Loading Scanner State */}
                    {cameraStatus === "loading" && (
                      <div className="snaprb-camera-loading-state">
                        <div className="snaprb-cyber-spinner" />
                        <p>⚡ INITIALIZING QUANTUM OPTIC SENSOR...</p>
                      </div>
                    )}

                    {/* Camera Fallback / Cyber Simulation Viewfinder */}
                    {!isCameraActive && cameraStatus !== "loading" && (
                      <div
                        className="snaprb-camera-fallback"
                        style={{
                          filter: AR_FILTERS.find((f) => f.id === selectedFilter)?.css || "none",
                        }}
                      >
                        <div className="snaprb-reticle-box">
                          <span className="reticle-corner top-left" />
                          <span className="reticle-corner top-right" />
                          <span className="reticle-corner bottom-left" />
                          <span className="reticle-corner bottom-right" />
                          <div className="reticle-center">
                            <span className="reticle-laser-dot" />
                            <p>CYBER SIMULATION VIEW READY</p>
                            <button
                              type="button"
                              className="snaprb-reconnect-btn"
                              onClick={startCamera}
                            >
                              🔄 Re-connect Camera
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Laser HUD Overlay */}
                    <div className="snaprb-hud-overlay">
                      <div className="hud-top-info">
                        <span>● REC 4K 60FPS</span>
                        <span>{isCameraActive ? "OPTIC SENSOR ON" : "CYBER SIM MODE"}</span>
                      </div>
                      {snapText && (
                        <div className="hud-caption-bubble">
                          <span>💬 {snapText}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Caption Bar & Shutter */}
                  <div className="snaprb-controls-bar">
                    <input
                      type="text"
                      className="snaprb-caption-input"
                      placeholder="Add snap caption, laser tag or vibe..."
                      value={snapText}
                      onChange={(e) => setSnapText(e.target.value)}
                      maxLength={60}
                    />

                    <div className="snaprb-shutter-row">
                      <button
                        type="button"
                        className="snaprb-shutter-btn"
                        onClick={takeSnap}
                        title="Take Instant Snap"
                      >
                        <span className="shutter-icon">⚡</span>
                      </button>
                    </div>
                  </div>

                  {/* Filter Pills */}
                  <div className="snaprb-filters-carousel">
                    <p className="filters-title">AR LASER &amp; TECH FILTERS:</p>
                    <div className="filters-list">
                      {AR_FILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={`filter-pill ${selectedFilter === f.id ? "active" : ""}`}
                          onClick={() => setSelectedFilter(f.id)}
                        >
                          <span className="filter-emoji">{f.icon}</span>
                          <span>{f.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Side Panel */}
                <aside className="snaprb-side-panel">
                  <div className="snaprb-side-card">
                    <h3 className="side-card-title">🔥 Trending Snap Stories</h3>
                    <div className="side-stories-list">
                      {SAMPLE_STORIES.map((st, i) => (
                        <div
                          key={st.id}
                          className="side-story-item"
                          onClick={() => {
                            setActiveStoryIndex(i);
                            setActiveTab("stories");
                          }}
                        >
                          <div className="story-avatar-ring">{st.avatar}</div>
                          <div className="story-meta">
                            <strong>{st.user}</strong>
                            <span>{st.caption}</span>
                          </div>
                          <span className="story-time">{st.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="snaprb-side-card tech-card">
                    <h3 className="side-card-title">⚡ SnapRB Studio</h3>
                    <ul className="snaprb-feature-list">
                      <li>📷 <strong>Live Camera Stream</strong> automatically turns OFF when closed.</li>
                      <li>🖼️ <strong>Instant Photo Capture</strong> with real-time AR filters.</li>
                      <li>🔒 <strong>Encrypted Snap Sharing</strong> directly to RBTChat rooms.</li>
                    </ul>
                  </div>
                </aside>
              </div>
            )}

            {/* Stories Tab */}
            {activeTab === "stories" && (
              <div className="snaprb-stories-view">
                <div className="stories-reel-grid">
                  {SAMPLE_STORIES.map((story, idx) => (
                    <div
                      key={story.id}
                      className={`story-reel-card ${activeStoryIndex === idx ? "highlighted" : ""}`}
                      style={{ background: story.gradient }}
                      onClick={() => setActiveStoryIndex(idx)}
                    >
                      <div className="story-reel-header">
                        <div className="story-reel-user">
                          <span className="story-reel-avatar">{story.avatar}</span>
                          <strong>{story.user}</strong>
                        </div>
                        <span className="story-reel-filter">{story.filter}</span>
                      </div>

                      <div className="story-reel-body">
                        <p className="story-reel-text">&ldquo;{story.caption}&rdquo;</p>
                      </div>

                      <div className="story-reel-footer">
                        <span>❤️ {story.likes} Likes</span>
                        <button
                          className="story-send-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            stopCamera();
                            setIsSnapRBOpen(false);
                            onOpenChats?.();
                          }}
                        >
                          Send to Chat 💬
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* My Snaps Gallery */}
            {activeTab === "gallery" && (
              <div className="snaprb-gallery-view">
                {capturedSnaps.length === 0 ? (
                  <div className="gallery-empty-card">
                    <div className="empty-icon">📷</div>
                    <h3>No Snaps Captured Yet</h3>
                    <p>Head over to the Instant Studio and press the shutter button to take your first snap!</p>
                    <button
                      className="gallery-start-btn"
                      onClick={() => setActiveTab("camera")}
                    >
                      ⚡ Open Camera Studio
                    </button>
                  </div>
                ) : (
                  <div className="gallery-snaps-grid">
                    {capturedSnaps.map((snap) => (
                      <div
                        key={snap.id}
                        className="gallery-snap-card"
                        style={{ background: snap.gradient }}
                      >
                        {snap.image ? (
                          <div className="snap-image-preview-wrapper">
                            <img src={snap.image} alt="Snap preview" className="snap-captured-img" />
                          </div>
                        ) : null}
                        <div className="snap-card-header">
                          <span className="snap-time">⏰ {snap.timestamp}</span>
                          <span className="snap-badge">Filter: {snap.filter}</span>
                        </div>
                        <div className="snap-card-content">
                          <p>{snap.caption}</p>
                        </div>
                        <div className="snap-card-actions">
                          {snap.image && (
                            <a
                              href={snap.image}
                              download={`snap_${Date.now()}.jpg`}
                              className="snap-download-btn"
                            >
                              ⬇️ Download
                            </a>
                          )}
                          <button
                            className="snap-action-btn"
                            onClick={() => {
                              stopCamera();
                              setIsSnapRBOpen(false);
                              onOpenChats?.();
                            }}
                          >
                            Share to Chat 🚀
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
