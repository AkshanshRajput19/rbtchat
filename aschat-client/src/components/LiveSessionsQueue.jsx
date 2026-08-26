import React, { useState, useEffect, useRef, useMemo } from "react";
import "./LiveSessionsQueue.css";
import { useToast } from "../context/ToastContext";

// ─── Default Mock Participants in Session ────────────────────────────────────
const INITIAL_PARTICIPANTS = [
  {
    id: "part-host",
    name: "Alex Sterling (Host)",
    role: "Host",
    avatar: "AS",
    avatarBg: "linear-gradient(135deg, #ec4899, #a855f7)",
    isMuted: false,
    isVideoOn: true,
    isHandRaised: false,
    isSpeaking: true,
    handRaisedTime: null,
  },
  {
    id: "part-2",
    name: "Elena Vance (AI Lead)",
    role: "Speaker",
    avatar: "EV",
    avatarBg: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    isMuted: false,
    isVideoOn: true,
    isHandRaised: false,
    isSpeaking: false,
    handRaisedTime: null,
  },
  {
    id: "part-3",
    name: "Marcus Chen",
    role: "Attendee",
    avatar: "MC",
    avatarBg: "linear-gradient(135deg, #10b981, #059669)",
    isMuted: true,
    isVideoOn: false,
    isHandRaised: true,
    isSpeaking: false,
    handRaisedTime: "2m ago",
  },
  {
    id: "part-4",
    name: "Sophia Rodriguez",
    role: "Attendee",
    avatar: "SR",
    avatarBg: "linear-gradient(135deg, #f59e0b, #d97706)",
    isMuted: true,
    isVideoOn: true,
    isHandRaised: true,
    isSpeaking: false,
    handRaisedTime: "45s ago",
  },
];

// ─── Scheduled Sessions Catalog ──────────────────────────────────────────────
const SCHEDULED_SESSIONS = [
  {
    id: "session-tech-sync",
    title: "Weekly Engineering & Architecture Sync",
    host: "Alex Sterling",
    participantsCount: 4,
    maxCapacity: 50,
    isLiveNow: true,
    queueCount: 2,
    code: "SYNC-8921",
    category: "Engineering",
  },
  {
    id: "session-ai-jam",
    title: "Live Prompt Engineering & Agentic Workflow Jam",
    host: "Elena Vance",
    participantsCount: 18,
    maxCapacity: 100,
    isLiveNow: true,
    queueCount: 5,
    code: "AI-JAM-402",
    category: "AI & Innovation",
  },
  {
    id: "session-office-hours",
    title: "Open Developer Office Hours & 1-on-1 Debug Queue",
    host: "Marcus Chen",
    participantsCount: 8,
    maxCapacity: 25,
    isLiveNow: false,
    startsIn: "Starts in 45 mins",
    queueCount: 0,
    code: "OFFICE-773",
    category: "Support & Review",
  },
];

// ─── Reaction Emojis ──────────────────────────────────────────────────────────
const REACTION_EMOJIS = ["❤️", "👏", "🔥", "🎉", "🚀", "💡", "💯", "😮"];

export default function LiveSessionsQueue({ currentUser, onNavigate }) {
  // Session View state: "lobby" | "in-meeting"
  const [sessionState, setSessionState] = useState("lobby");
  const [currentMeeting, setCurrentMeeting] = useState(SCHEDULED_SESSIONS[0]);
  const [joinCodeInput, setJoinCodeInput] = useState("");

  // Media state
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [layoutMode, setLayoutMode] = useState("stage"); // "stage" | "grid" | "whiteboard"

  // Drawers
  const [activeDrawer, setActiveDrawer] = useState("chat"); // "chat" | "queue" | "participants" | null
  const [chatMessages, setChatMessages] = useState([
    {
      id: "msg-1",
      sender: "Alex Sterling",
      text: "Welcome everyone! Feel free to raise your hand to ask questions or share your screen.",
      time: "6:01 PM",
      isHost: true,
    },
    {
      id: "msg-2",
      sender: "Elena Vance",
      text: "I am ready to demo the new agentic workflow tool pipeline.",
      time: "6:03 PM",
      isHost: false,
    },
  ]);
  const [newChatMessage, setNewChatMessage] = useState("");

  // Participants list & Speaker Queue
  const [participants, setParticipants] = useState(INITIAL_PARTICIPANTS);

  // Floating reactions array
  const [floatingReactions, setFloatingReactions] = useState([]);

  // Marker / Whiteboard state
  const [isMarkerActive, setIsMarkerActive] = useState(false);
  const [markerColor, setMarkerColor] = useState("#ec4899");
  const [markerSize, setMarkerSize] = useState(4);
  const [isErasing, setIsErasing] = useState(false);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  // Video streams refs
  const localVideoRef = useRef(null);
  const screenShareVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  // Timer
  const [meetingSeconds, setMeetingSeconds] = useState(872); // ~14:32

  const toast = useToast();

  // Meeting timer effect
  useEffect(() => {
    let interval = null;
    if (sessionState === "in-meeting") {
      interval = setInterval(() => {
        setMeetingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionState]);

  const formatTimer = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // ── Start/Stop Camera Media Stream ──────────────────────────────────────────
  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setIsVideoOn(true);
        setIsMuted(false);
      }
    } catch (err) {
      console.warn("Camera preview unavailable or permission denied, fallback active:", err);
      setIsVideoOn(true);
    }
  };

  const stopCamera = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    setIsVideoOn(false);
  };

  const toggleCamera = () => {
    if (isVideoOn) {
      stopCamera();
      toast.info("Camera turned off", "Video Muted");
    } else {
      startCamera();
      toast.success("Camera turned on", "Video Active");
    }
  };

  const toggleMic = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = !next;
        });
      }
      if (next) {
        toast.info("Microphone muted", "Audio Muted");
      } else {
        toast.success("Microphone unmuted", "Audio Live");
      }
      return next;
    });
  };

  // ── Screen Sharing ──────────────────────────────────────────────────────────
  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
      }
      if (screenShareVideoRef.current) {
        screenShareVideoRef.current.srcObject = null;
      }
      setIsScreenSharing(false);
      toast.info("Screen sharing ended", "Presentation Stopped");
    } else {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
          const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true,
          });
          screenStreamRef.current = stream;
          if (screenShareVideoRef.current) {
            screenShareVideoRef.current.srcObject = stream;
          }
          setIsScreenSharing(true);
          setLayoutMode("stage");
          toast.success("Screen sharing started! All participants can now see your screen.", "Sharing Screen");

          stream.getVideoTracks()[0].onended = () => {
            setIsScreenSharing(false);
            if (screenShareVideoRef.current) {
              screenShareVideoRef.current.srcObject = null;
            }
            toast.info("Screen sharing ended", "Screen Share Closed");
          };
        } else {
          setIsScreenSharing(true);
          toast.success("Mock screen share presentation mode enabled.", "Screen Sharing");
        }
      } catch (err) {
        console.warn("Screen share cancelled or not allowed:", err);
      }
    }
  };

  // ── Raise Hand & Queue ──────────────────────────────────────────────────────
  const toggleRaiseHand = () => {
    setIsHandRaised((prev) => {
      const next = !prev;
      const userName = currentUser?.displayName || currentUser?.username || "You";

      if (next) {
        toast.success("Hand raised! You've been placed in the speaker queue.", "Hand Raised ✋");
        // Add user to participants list as hand raised
        setParticipants((list) => {
          const exists = list.some((p) => p.id === "you");
          if (exists) {
            return list.map((p) => (p.id === "you" ? { ...p, isHandRaised: true, handRaisedTime: "Just now" } : p));
          }
          return [
            ...list,
            {
              id: "you",
              name: `${userName} (You)`,
              role: "Attendee",
              avatar: userName.slice(0, 2).toUpperCase(),
              avatarBg: "linear-gradient(135deg, #ec4899, #a855f7)",
              isMuted: isMuted,
              isVideoOn: isVideoOn,
              isHandRaised: true,
              isSpeaking: false,
              handRaisedTime: "Just now",
            },
          ];
        });
      } else {
        toast.info("Hand lowered.", "Hand Lowered");
        setParticipants((list) =>
          list.map((p) => (p.id === "you" ? { ...p, isHandRaised: false, handRaisedTime: null } : p))
        );
      }
      return next;
    });
  };

  // ── Floating Reactions ──────────────────────────────────────────────────────
  const triggerReaction = (emoji) => {
    const id = Date.now() + Math.random();
    const left = Math.floor(Math.random() * 60) + 20; // 20% to 80% width
    const newReaction = { id, emoji, left };
    setFloatingReactions((prev) => [...prev, newReaction]);

    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
    }, 2400);
  };

  // ── Chat Messaging ──────────────────────────────────────────────────────────
  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!newChatMessage.trim()) return;

    const senderName = currentUser?.displayName || currentUser?.username || "You";
    const newMsg = {
      id: "msg-" + Date.now(),
      sender: senderName,
      text: newChatMessage.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isHost: false,
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setNewChatMessage("");
  };

  // ── Canvas Marker Drawing System ────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Resize canvas to match display size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [isMarkerActive, layoutMode]);

  const startDrawing = (e) => {
    if (!isMarkerActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();

    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e) => {
    if (!isDrawingRef.current || !isMarkerActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();

    ctx.strokeStyle = isErasing ? "rgba(18, 21, 33, 1)" : markerColor;
    ctx.lineWidth = isErasing ? markerSize * 4 : markerSize;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    toast.info("Whiteboard annotations cleared.", "Canvas Reset");
  };

  // ── Join / Leave Meeting ────────────────────────────────────────────────────
  const handleJoinSession = (session) => {
    setCurrentMeeting(session);
    setSessionState("in-meeting");
    startCamera();
    toast.success(`Connected to room: "${session.title}"`, "Meeting Joined 🚀");
  };

  const handleLeaveSession = async () => {
    const confirmed = await toast.confirm({
      title: "Leave Live Session",
      message: "Are you sure you want to leave this live meeting room?",
      confirmText: "Leave Session",
      cancelText: "Stay in Call",
      isDanger: true,
    });

    if (confirmed) {
      stopCamera();
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      setIsScreenSharing(false);
      setIsHandRaised(false);
      setSessionState("lobby");
      toast.info("You left the live session.", "Disconnected");
    }
  };

  const speakerQueue = useMemo(() => {
    return participants.filter((p) => p.isHandRaised);
  }, [participants]);

  // ── RENDER LOBBY / PRE-JOIN HUB ─────────────────────────────────────────────
  if (sessionState === "lobby") {
    return (
      <div className="live-lobby-page">
        {/* ── Lobby Hero Header ─────────────────────────────── */}
        <section className="live-lobby-hero">
          <div className="live-lobby-hero-content">
            <div className="live-lobby-pill">
              <span className="live-pulsing-dot" />
              <span>LIVE VIRTUAL STAGE &amp; QUEUE HUB</span>
            </div>

            <h1 className="live-lobby-title">Live Sessions &amp; Speaker Queue</h1>
            <p className="live-lobby-desc">
              Join interactive video masterclasses, multi-participant roundtables, screen-sharing work sessions, and real-time 1-on-1 speaker queues.
            </p>

            {/* Quick Join Bar */}
            <div className="live-quick-join-wrap">
              <input
                type="text"
                className="live-quick-join-input"
                placeholder="Enter Meeting Code (e.g. SYNC-8921)..."
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                className="live-quick-join-btn"
                onClick={() => {
                  if (!joinCodeInput.trim()) {
                    toast.warning("Please enter a valid meeting code", "Code Required");
                    return;
                  }
                  handleJoinSession({
                    id: "custom-" + joinCodeInput,
                    title: `Session Room [${joinCodeInput}]`,
                    host: "Live Room",
                    participantsCount: 1,
                    maxCapacity: 50,
                    isLiveNow: true,
                    code: joinCodeInput,
                  });
                }}
              >
                <span>Join Meeting</span>
                <span>➔</span>
              </button>
            </div>
          </div>

          <div className="live-lobby-stats-card">
            <div className="live-stat-box">
              <span className="live-stat-val">HD 1080p</span>
              <span className="live-stat-label">Ultra-Low Latency</span>
            </div>
            <div className="live-stat-divider" />
            <div className="live-stat-box">
              <span className="live-stat-val">2 Active</span>
              <span className="live-stat-label">Live Stage Rooms</span>
            </div>
            <div className="live-stat-divider" />
            <div className="live-stat-box">
              <span className="live-stat-val">7 In Queue</span>
              <span className="live-stat-label">Total Hand Raises</span>
            </div>
          </div>
        </section>

        {/* ── Active & Scheduled Sessions Grid ────────────────── */}
        <section className="live-sessions-catalog">
          <div className="live-catalog-header">
            <h3>
              Active Rooms &amp; Stage Sessions
              <span className="live-catalog-count">({SCHEDULED_SESSIONS.length})</span>
            </h3>

            <button
              type="button"
              className="live-create-room-btn"
              onClick={() => {
                const newCode = "MEET-" + Math.floor(1000 + Math.random() * 9000);
                handleJoinSession({
                  id: "instant-" + Date.now(),
                  title: `${currentUser?.displayName || "My"} Instant Workspace Room`,
                  host: currentUser?.displayName || currentUser?.username || "You",
                  participantsCount: 1,
                  maxCapacity: 50,
                  isLiveNow: true,
                  code: newCode,
                });
              }}
            >
              <span>+ Start Instant Meeting</span>
            </button>
          </div>

          <div className="live-rooms-grid">
            {SCHEDULED_SESSIONS.map((session) => (
              <div key={session.id} className="live-room-card">
                <div className="live-room-card-header">
                  {session.isLiveNow ? (
                    <span className="live-badge-now">
                      <span className="live-pulsing-dot small" />
                      LIVE NOW
                    </span>
                  ) : (
                    <span className="live-badge-scheduled">⏱️ {session.startsIn}</span>
                  )}
                  <span className="live-room-code">{session.code}</span>
                </div>

                <h4 className="live-room-title">{session.title}</h4>

                <div className="live-room-meta">
                  <div className="live-meta-item">
                    <span>Host:</span>
                    <strong>{session.host}</strong>
                  </div>
                  <div className="live-meta-item">
                    <span>Participants:</span>
                    <strong>{session.participantsCount} / {session.maxCapacity}</strong>
                  </div>
                  <div className="live-meta-item">
                    <span>Speaker Queue:</span>
                    <strong>{session.queueCount} in line</strong>
                  </div>
                </div>

                <div className="live-room-footer">
                  <span className="live-room-cat">{session.category}</span>
                  <button
                    type="button"
                    className="live-join-stage-btn"
                    onClick={() => handleJoinSession(session)}
                  >
                    <span>{session.isLiveNow ? "Join Stage Room" : "Enter Waiting Room"}</span>
                    <span>➔</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ── RENDER ACTIVE IN-MEETING STAGE PLATFORM ──────────────────────────────────
  return (
    <div className="live-meeting-container">
      {/* ── Floating Reaction Particles ────────────────────── */}
      <div className="live-floating-reactions-container">
        {floatingReactions.map((r) => (
          <div
            key={r.id}
            className="live-floating-reaction"
            style={{ left: `${r.left}%` }}
          >
            {r.emoji}
          </div>
        ))}
      </div>

      {/* ── Meeting Top Bar ─────────────────────────────────── */}
      <header className="live-meeting-header">
        <div className="live-header-left">
          <div className="live-status-pill">
            <span className="live-pulsing-dot" />
            <span>LIVE</span>
          </div>

          <div className="live-meeting-info">
            <h2 className="live-meeting-name">{currentMeeting.title}</h2>
            <div className="live-meeting-meta-row">
              <span className="live-timer-badge">⏱️ {formatTimer(meetingSeconds)}</span>
              <span className="live-room-code-tag">Room ID: {currentMeeting.code}</span>
              <button
                type="button"
                className="live-copy-link-btn"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(`${window.location.origin}/meet/${currentMeeting.code}`);
                    toast.success("Meeting invite link copied!", "Link Copied");
                  }
                }}
              >
                📋 Copy Invite
              </button>
            </div>
          </div>
        </div>

        <div className="live-header-right">
          {/* Layout Mode Toggles */}
          <div className="live-layout-toggles">
            <button
              type="button"
              className={`live-layout-btn ${layoutMode === "stage" ? "active" : ""}`}
              onClick={() => setLayoutMode("stage")}
              title="Stage Spotlight Mode"
            >
              🖥️ Stage
            </button>
            <button
              type="button"
              className={`live-layout-btn ${layoutMode === "grid" ? "active" : ""}`}
              onClick={() => setLayoutMode("grid")}
              title="Grid View Mode"
            >
              ▦ Grid
            </button>
            <button
              type="button"
              className={`live-layout-btn ${layoutMode === "whiteboard" ? "active" : ""}`}
              onClick={() => {
                setLayoutMode("whiteboard");
                setIsMarkerActive(true);
              }}
              title="Interactive Whiteboard"
            >
              🎨 Board
            </button>
          </div>

          {/* Leave Button */}
          <button
            type="button"
            className="live-leave-call-btn"
            onClick={handleLeaveSession}
          >
            Leave Session
          </button>
        </div>
      </header>

      {/* ── Main Stage & Drawers Layout ─────────────────────── */}
      <div className="live-main-viewport">
        {/* ── Video Stage Area ──────────────────────────────── */}
        <main className={`live-stage-area mode-${layoutMode}`}>
          {/* Canvas Whiteboard Annotation Overlay */}
          <canvas
            ref={canvasRef}
            className={`live-marker-canvas ${isMarkerActive ? "active" : ""}`}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
          />

          {/* Marker Toolbar (When Marker is Active) */}
          {isMarkerActive && (
            <div className="live-marker-toolbar">
              <div className="live-marker-tools">
                <button
                  type="button"
                  className={`live-marker-tool-btn ${!isErasing ? "active" : ""}`}
                  onClick={() => setIsErasing(false)}
                >
                  ✏️ Pen
                </button>
                <button
                  type="button"
                  className={`live-marker-tool-btn ${isErasing ? "active" : ""}`}
                  onClick={() => setIsErasing(true)}
                >
                  🧹 Eraser
                </button>
              </div>

              {!isErasing && (
                <div className="live-color-palette">
                  {["#ec4899", "#a855f7", "#06b6d4", "#22c55e", "#f59e0b", "#ffffff"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`live-color-dot ${markerColor === c ? "active" : ""}`}
                      style={{ background: c }}
                      onClick={() => setMarkerColor(c)}
                    />
                  ))}
                </div>
              )}

              <div className="live-size-picker">
                {[2, 5, 10, 20].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`live-size-btn ${markerSize === sz ? "active" : ""}`}
                    onClick={() => setMarkerSize(sz)}
                  >
                    {sz}px
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="live-clear-board-btn"
                onClick={clearCanvas}
              >
                Clear Board
              </button>
            </div>
          )}

          {/* ── Presentation / Stage Main Tile ────────────────── */}
          {layoutMode === "stage" && (
            <div className="live-spotlight-display">
              {isScreenSharing ? (
                <div className="live-screenshare-stage">
                  <video
                    ref={screenShareVideoRef}
                    autoPlay
                    playsInline
                    className="live-screenshare-video"
                  />
                  <div className="live-screenshare-banner">
                    <span>🖥️ You are sharing your screen</span>
                  </div>
                </div>
              ) : (
                <div className="live-speaker-spotlight">
                  <div className="live-spotlight-avatar-box">
                    <div className="live-spotlight-avatar">AS</div>
                    <div className="live-speaking-pulse" />
                  </div>
                  <div className="live-spotlight-caption">
                    <h3>Alex Sterling (Host)</h3>
                    <span>Presenting: "Architecture & Multi-Agent Workflows"</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Whiteboard Dedicated Canvas Stage ──────────────── */}
          {layoutMode === "whiteboard" && (
            <div className="live-whiteboard-stage">
              <div className="live-whiteboard-watermark">
                🎨 Interactive Live Whiteboard &amp; Annotations
              </div>
            </div>
          )}

          {/* ── Participant Video Strip / Grid ─────────────────── */}
          <div className={`live-participants-grid ${layoutMode}`}>
            {/* Local User Preview Tile */}
            <div className={`live-video-tile is-local ${isHandRaised ? "hand-raised" : ""}`}>
              {isVideoOn ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="live-camera-feed"
                />
              ) : (
                <div className="live-avatar-placeholder" style={{ background: "linear-gradient(135deg, #ec4899, #a855f7)" }}>
                  {(currentUser?.displayName || currentUser?.username || "You").slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="live-tile-overlay">
                <div className="live-tile-name">
                  {currentUser?.displayName || currentUser?.username || "You"} (You)
                </div>
                <div className="live-tile-status-icons">
                  {isHandRaised && <span className="live-tile-hand">✋ In Queue</span>}
                  <span className={`live-tile-mic ${isMuted ? "muted" : "live"}`}>
                    {isMuted ? "🔇" : "🎤"}
                  </span>
                </div>
              </div>
            </div>

            {/* Remote Participants Tiles */}
            {participants.map((p) => (
              <div
                key={p.id}
                className={`live-video-tile ${p.isSpeaking ? "is-speaking" : ""} ${p.isHandRaised ? "hand-raised" : ""}`}
              >
                {p.isVideoOn ? (
                  <div className="live-mock-video-bg">
                    <div className="live-avatar-placeholder small" style={{ background: p.avatarBg }}>
                      {p.avatar}
                    </div>
                  </div>
                ) : (
                  <div className="live-avatar-placeholder" style={{ background: p.avatarBg }}>
                    {p.avatar}
                  </div>
                )}

                <div className="live-tile-overlay">
                  <div className="live-tile-name">
                    {p.name} {p.role === "Host" && <span className="host-badge">HOST</span>}
                  </div>
                  <div className="live-tile-status-icons">
                    {p.isHandRaised && <span className="live-tile-hand">✋ #{speakerQueue.findIndex((q) => q.id === p.id) + 1}</span>}
                    <span className={`live-tile-mic ${p.isMuted ? "muted" : "live"}`}>
                      {p.isMuted ? "🔇" : "🎤"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* ── Side Drawers (Chat, Queue, Participants) ──────── */}
        {activeDrawer && (
          <aside className="live-side-drawer">
            {/* Drawer Tabs */}
            <div className="live-drawer-tabs">
              <button
                type="button"
                className={`live-tab-btn ${activeDrawer === "chat" ? "active" : ""}`}
                onClick={() => setActiveDrawer("chat")}
              >
                💬 Chat ({chatMessages.length})
              </button>
              <button
                type="button"
                className={`live-tab-btn ${activeDrawer === "queue" ? "active" : ""}`}
                onClick={() => setActiveDrawer("queue")}
              >
                ✋ Queue ({speakerQueue.length})
              </button>
              <button
                type="button"
                className={`live-tab-btn ${activeDrawer === "participants" ? "active" : ""}`}
                onClick={() => setActiveDrawer("participants")}
              >
                👥 ({participants.length + 1})
              </button>
              <button
                type="button"
                className="live-drawer-close"
                onClick={() => setActiveDrawer(null)}
              >
                ✕
              </button>
            </div>

            {/* ── Chat Tab Content ────────────────────────────── */}
            {activeDrawer === "chat" && (
              <div className="live-chat-panel">
                <div className="live-chat-messages">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="live-chat-msg-item">
                      <div className="live-msg-header">
                        <strong>{msg.sender}</strong>
                        {msg.isHost && <span className="host-badge">HOST</span>}
                        <small>{msg.time}</small>
                      </div>
                      <p className="live-msg-body">{msg.text}</p>
                    </div>
                  ))}
                </div>

                <form className="live-chat-input-bar" onSubmit={handleSendChatMessage}>
                  <input
                    type="text"
                    placeholder="Send a message to everyone..."
                    value={newChatMessage}
                    onChange={(e) => setNewChatMessage(e.target.value)}
                  />
                  <button type="submit" className="live-chat-send-btn">
                    ➤
                  </button>
                </form>
              </div>
            )}

            {/* ── Speaker Queue Tab Content ───────────────────── */}
            {activeDrawer === "queue" && (
              <div className="live-queue-panel">
                <div className="live-queue-header-box">
                  <h4>✋ Speaker Queue &amp; Hand Raises</h4>
                  <p>Participants in line to speak or present on stage.</p>
                </div>

                {speakerQueue.length === 0 ? (
                  <div className="live-queue-empty">
                    <span>✨</span>
                    <p>No hands raised right now.</p>
                    <button
                      type="button"
                      className="live-raise-hand-action-btn"
                      onClick={toggleRaiseHand}
                    >
                      {isHandRaised ? "Lower Hand" : "✋ Raise Your Hand"}
                    </button>
                  </div>
                ) : (
                  <div className="live-queue-list">
                    {speakerQueue.map((item, index) => (
                      <div key={item.id} className="live-queue-item">
                        <div className="live-queue-pos">#{index + 1}</div>
                        <div className="live-queue-avatar" style={{ background: item.avatarBg }}>
                          {item.avatar}
                        </div>
                        <div className="live-queue-details">
                          <strong>{item.name}</strong>
                          <small>Waiting: {item.handRaisedTime || "Just now"}</small>
                        </div>
                        <div className="live-queue-actions">
                          <button
                            type="button"
                            className="live-grant-mic-btn"
                            onClick={() => toast.success(`Granted mic to ${item.name}!`, "Stage Access")}
                          >
                            Grant Mic
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Participants Tab Content ────────────────────── */}
            {activeDrawer === "participants" && (
              <div className="live-participants-panel">
                <div className="live-participants-list">
                  {/* You */}
                  <div className="live-participant-row">
                    <div className="live-queue-avatar" style={{ background: "linear-gradient(135deg, #ec4899, #a855f7)" }}>
                      {(currentUser?.displayName || currentUser?.username || "You").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="live-part-info">
                      <strong>{currentUser?.displayName || currentUser?.username || "You"} (You)</strong>
                      <small>{isVideoOn ? "📹 Video Live" : "📷 Video Off"}</small>
                    </div>
                    <div className="live-part-status">
                      <span>{isMuted ? "🔇" : "🎤"}</span>
                    </div>
                  </div>

                  {/* Others */}
                  {participants.map((p) => (
                    <div key={p.id} className="live-participant-row">
                      <div className="live-queue-avatar" style={{ background: p.avatarBg }}>
                        {p.avatar}
                      </div>
                      <div className="live-part-info">
                        <strong>{p.name}</strong>
                        <small>{p.role}</small>
                      </div>
                      <div className="live-part-status">
                        {p.isHandRaised && <span>✋</span>}
                        <span>{p.isMuted ? "🔇" : "🎤"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* ── Bottom Meeting Control Dock ─────────────────────── */}
      <footer className="live-control-dock">
        <div className="live-control-group main-controls">
          {/* Mute Mic */}
          <button
            type="button"
            className={`live-dock-btn ${isMuted ? "is-off" : "is-active"}`}
            onClick={toggleMic}
            title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            <span className="live-dock-icon">{isMuted ? "🔇" : "🎤"}</span>
            <span className="live-dock-lbl">{isMuted ? "Unmute" : "Mute"}</span>
          </button>

          {/* Toggle Camera */}
          <button
            type="button"
            className={`live-dock-btn ${!isVideoOn ? "is-off" : "is-active"}`}
            onClick={toggleCamera}
            title={isVideoOn ? "Stop Video" : "Start Video"}
          >
            <span className="live-dock-icon">{isVideoOn ? "📹" : "📷"}</span>
            <span className="live-dock-lbl">{isVideoOn ? "Stop Video" : "Start Video"}</span>
          </button>

          {/* Share Screen */}
          <button
            type="button"
            className={`live-dock-btn ${isScreenSharing ? "is-active-share" : ""}`}
            onClick={toggleScreenShare}
            title={isScreenSharing ? "Stop Sharing" : "Share Screen"}
          >
            <span className="live-dock-icon">🖥️</span>
            <span className="live-dock-lbl">{isScreenSharing ? "Stop Share" : "Share Screen"}</span>
          </button>

          {/* Marker & Whiteboard */}
          <button
            type="button"
            className={`live-dock-btn ${isMarkerActive ? "is-active-marker" : ""}`}
            onClick={() => {
              setIsMarkerActive((prev) => !prev);
              if (!isMarkerActive) {
                toast.success("Marker annotation mode enabled! Draw anywhere on stage.", "Marker Active ✏️");
              }
            }}
            title="Marker & Annotations"
          >
            <span className="live-dock-icon">✏️</span>
            <span className="live-dock-lbl">Marker</span>
          </button>

          {/* Raise Hand */}
          <button
            type="button"
            className={`live-dock-btn ${isHandRaised ? "is-active-hand" : ""}`}
            onClick={toggleRaiseHand}
            title={isHandRaised ? "Lower Hand" : "Raise Hand"}
          >
            <span className="live-dock-icon">✋</span>
            <span className="live-dock-lbl">{isHandRaised ? "Lower Hand" : "Raise Hand"}</span>
          </button>
        </div>

        {/* Reaction Bar */}
        <div className="live-reactions-dock">
          {REACTION_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="live-reaction-btn"
              onClick={() => triggerReaction(emoji)}
              title={`React with ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Drawer Toggles */}
        <div className="live-control-group side-controls">
          <button
            type="button"
            className={`live-dock-btn ${activeDrawer === "chat" ? "drawer-open" : ""}`}
            onClick={() => setActiveDrawer((prev) => (prev === "chat" ? null : "chat"))}
            title="Meeting Chat"
          >
            <span className="live-dock-icon">💬</span>
            <span className="live-dock-lbl">Chat</span>
          </button>

          <button
            type="button"
            className={`live-dock-btn ${activeDrawer === "queue" ? "drawer-open" : ""}`}
            onClick={() => setActiveDrawer((prev) => (prev === "queue" ? null : "queue"))}
            title="Speaker Queue"
          >
            <span className="live-dock-icon">✋</span>
            <span className="live-dock-lbl">Queue ({speakerQueue.length})</span>
          </button>

          <button
            type="button"
            className={`live-dock-btn ${activeDrawer === "participants" ? "drawer-open" : ""}`}
            onClick={() => setActiveDrawer((prev) => (prev === "participants" ? null : "participants"))}
            title="Participants"
          >
            <span className="live-dock-icon">👥</span>
            <span className="live-dock-lbl">People</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
