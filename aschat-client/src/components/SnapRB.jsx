import { useState, useRef, useEffect } from "react";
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

export default function SnapRB({ onOpenChats, currentUser }) {
  const [activeTab, setActiveTab] = useState("camera"); // camera | stories | gallery
  const [selectedFilter, setSelectedFilter] = useState("cyberpunk");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedSnaps, setCapturedSnaps] = useState([]);
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [snapText, setSnapText] = useState("");
  const [isZenMode, setIsZenMode] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [flashAnimation, setFlashAnimation] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);

  // Initialize Camera Stream
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsCameraActive(true);
      } else {
        setCameraError("Camera device not supported on this browser.");
      }
    } catch (err) {
      console.warn("Camera access fallback:", err);
      setCameraError("Camera access preview mode enabled (click Snap to capture high-tech test frames).");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Snap Capture action
  const takeSnap = () => {
    setFlashAnimation(true);
    setTimeout(() => setFlashAnimation(false), 300);

    const newSnap = {
      id: `snap_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      filter: selectedFilter,
      caption: snapText || "⚡ Captured on SnapRB",
      gradient: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)",
      likes: 1,
    };

    setCapturedSnaps((prev) => [newSnap, ...prev]);
    setSnapText("");
  };

  return (
    <div className="snaprb-page-wrapper">
      {/* 3D High-Tech Laser Wallpaper Background */}
      <DynamicHomeWallpaper />

      {/* Floating Logo Button (Only Logo, No Text) */}
      <div className="snaprb-zen-bar">
        <button
          className={`snaprb-zen-toggle ${isZenMode ? "active" : ""}`}
          onClick={() => setIsZenMode(!isZenMode)}
          aria-label={isZenMode ? "Open SnapRB" : "Hide SnapRB"}
          title={isZenMode ? "Open SnapRB" : "Hide SnapRB"}
        >
          <img src="/snaprb-logo.png" alt="SnapRB Logo" className="snaprb-mini-logo" />
        </button>
      </div>

      {/* Main SnapRB Glassmorphism Container */}
      {!isZenMode && (
        <div className="snaprb-main-container">
          {/* Header Bar */}
          <header className="snaprb-header">
            <div className="snaprb-brand-title">
              <img src="/snaprb-logo.png" alt="SnapRB Logo" className="snaprb-app-logo" />
              <div className="snaprb-title-text">
                <h1>SnapRB</h1>
                <span className="snaprb-tagline">3D Cyber Media &amp; Instant Snap Studio</span>
              </div>
            </div>

            <div className="snaprb-status-badge">
              <span className="snaprb-pulse-dot" />
              <strong>SNAP ENGINE v2.6 ACTIVE</strong>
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

          {/* Content Area */}
          {activeTab === "camera" && (
            <div className="snaprb-studio-layout">
              {/* Viewfinder Card */}
              <div className="snaprb-viewfinder-card">
                <div className={`snaprb-camera-viewport ${flashAnimation ? "snap-flash" : ""}`}>
                  {isCameraActive ? (
                    <video
                      ref={videoRef}
                      className="snaprb-video-stream"
                      style={{
                        filter: AR_FILTERS.find((f) => f.id === selectedFilter)?.css || "none",
                      }}
                      autoPlay
                      playsInline
                      muted
                    />
                  ) : (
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
                          <p>QUANTUM OPTIC SENSOR READY</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Laser Grid HUD Overlay */}
                  <div className="snaprb-hud-overlay">
                    <div className="hud-top-info">
                      <span>● REC 4K 60FPS</span>
                      <span>ISO 800 • AI FILTER ON</span>
                    </div>
                    {snapText && (
                      <div className="hud-caption-bubble">
                        <span>💬 {snapText}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Caption Input & Shutter Bar */}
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
                      title="Take High-Tech Snap"
                    >
                      <span className="shutter-inner-glow" />
                      <span className="shutter-icon">⚡</span>
                    </button>
                  </div>
                </div>

                {/* AR Filter Carousel */}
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

              {/* Sidebar Quick Stories & Tips */}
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
                  <h3 className="side-card-title">⚡ SnapRB Features</h3>
                  <ul className="snaprb-feature-list">
                    <li>✨ <strong>Ultra 4K Dynamic Viewfinder</strong> with real-time AR filters.</li>
                    <li>🔒 <strong>Encrypted Snap Sharing</strong> directly to RBTChat rooms.</li>
                    <li>💰 <strong>Fintech &amp; Tech Overlays</strong> with animated currency glyphs.</li>
                    <li>🕶️ <strong>Zen Mode Support</strong> for pure 3D laser wallpaper viewing.</li>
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
                    <div key={snap.id} className="gallery-snap-card" style={{ background: snap.gradient }}>
                      <div className="snap-card-header">
                        <span className="snap-time">⏰ {snap.timestamp}</span>
                        <span className="snap-badge">Filter: {snap.filter}</span>
                      </div>
                      <div className="snap-card-content">
                        <p>{snap.caption}</p>
                      </div>
                      <div className="snap-card-actions">
                        <button
                          className="snap-action-btn"
                          onClick={() => onOpenChats?.()}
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
      )}
    </div>
  );
}
