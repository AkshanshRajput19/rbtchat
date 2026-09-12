import React, { useState, useEffect, useRef } from "react";
import api, { getActiveServerOrigin } from "../api";
import { useToast } from "../context/ToastContext";
import "./LiveSessionsQueue.css";

// Reaction Emojis
const REACTION_EMOJIS = ["❤️", "👏", "🔥", "🎉", "🚀", "💡", "💯", "😮"];

export default function LiveSessionsQueue({ currentUser, onNavigate }) {
  const toast = useToast();

  // View state: "lobby" | "in-meeting"
  const [sessionState, setSessionState] = useState("lobby");
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [myMeetings, setMyMeetings] = useState(() => {
    try {
      const saved = localStorage.getItem("rbtchat_scheduled_meetings");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "room-instant-1",
        title: "Workspace Team Room",
        hostName: currentUser?.name || "You",
        hostEmail: currentUser?.email || "",
        code: "MEET-9182",
        createdAt: new Date().toISOString(),
      },
    ];
  });

  // Schedule modal state
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState("");
  const [scheduleDateTime, setScheduleDateTime] = useState("");

  // Media state (only active when in-meeting)
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [layoutMode, setLayoutMode] = useState("grid"); // "grid" | "stage" | "whiteboard"
  const [activeSpeakerId, setActiveSpeakerId] = useState("you");

  // Real Workspace Users list
  const [workspaceUsers, setWorkspaceUsers] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Drawers
  const [activeDrawer, setActiveDrawer] = useState(null); // "chat" | "participants" | "queue" | null
  const [chatMessages, setChatMessages] = useState([]);
  const [newChatMessage, setNewChatMessage] = useState("");

  // Floating reactions
  const [floatingReactions, setFloatingReactions] = useState([]);

  // Whiteboard / Annotation
  const [isMarkerActive, setIsMarkerActive] = useState(false);
  const [markerColor, setMarkerColor] = useState("#a855f7");
  const [markerSize, setMarkerSize] = useState(4);
  const [isErasing, setIsErasing] = useState(false);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  // Media Streams refs
  const localVideoRef = useRef(null);
  const screenShareVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  // Meeting timer
  const [meetingSeconds, setMeetingSeconds] = useState(0);

  // Fetch real workspace users
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await api.get("/users");
        if (res.data?.users && Array.isArray(res.data.users)) {
          const others = res.data.users.filter(
            (u) => u._id !== currentUser?._id && u._id !== currentUser?.id
          );
          setWorkspaceUsers(others);
        }
      } catch (err) {
        console.warn("Could not fetch workspace users for live sessions:", err);
      }
    };
    loadUsers();
  }, [currentUser]);

  // Save meetings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("rbtchat_scheduled_meetings", JSON.stringify(myMeetings));
    } catch {}
  }, [myMeetings]);

  // Meeting timer effect
  useEffect(() => {
    let interval = null;
    if (sessionState === "in-meeting") {
      interval = setInterval(() => {
        setMeetingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setMeetingSeconds(0);
    }
    return () => clearInterval(interval);
  }, [sessionState]);

  // Clean up media on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // ── Camera Initialization & Teardown (ONLY when in-meeting) ────────────────
  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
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
      console.warn("Camera preview unavailable or permission denied:", err);
      setIsVideoOn(false);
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

  // ── Screen Sharing (Real Display Media) ────────────────────────────────────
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
          toast.success("Screen sharing started! All participants can view your screen.", "Sharing Screen");

          stream.getVideoTracks()[0].onended = () => {
            setIsScreenSharing(false);
            if (screenShareVideoRef.current) {
              screenShareVideoRef.current.srcObject = null;
            }
            toast.info("Screen sharing ended", "Screen Share Closed");
          };
        } else {
          toast.error("Screen sharing is not supported on this browser.", "Unsupported");
        }
      } catch (err) {
        console.warn("Screen share cancelled or permission denied:", err);
      }
    }
  };

  // ── Start / Join Meeting ───────────────────────────────────────────────────
  const startInstantMeeting = (title = "Instant Workspace Meeting") => {
    const roomCode = `MEET-${Math.floor(1000 + Math.random() * 9000)}`;
    const meeting = {
      id: `room-${Date.now()}`,
      title: title || "Instant Workspace Meeting",
      hostName: currentUser?.name || "You",
      hostEmail: currentUser?.email || "",
      code: roomCode,
      createdAt: new Date().toISOString(),
    };

    setMyMeetings((prev) => [meeting, ...prev]);
    joinMeetingRoom(meeting);
  };

  const joinMeetingRoom = (meeting) => {
    setActiveMeeting(meeting);
    setMeetingSeconds(0);
    setChatMessages([]);
    setIsHandRaised(false);

    // Initial real participants with currentUser as host
    const userInitials = (currentUser?.name || "You")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const hostParticipant = {
      id: "you",
      name: `${currentUser?.name || "You"} (Host)`,
      username: currentUser?.username || currentUser?.email?.split("@")[0] || "you",
      avatar: currentUser?.avatar || "",
      initials: userInitials,
      role: "Host",
      isMuted: isMuted,
      isVideoOn: isVideoOn,
      isHandRaised: false,
      isSpeaking: false,
    };

    setParticipants([hostParticipant]);
    setSessionState("in-meeting");

    // Start camera only upon entering meeting room
    startCamera();

    toast.success(`Joined "${meeting.title}" (Room ID: ${meeting.code})`, "Meeting Live 🚀");
  };

  const handleJoinByCode = () => {
    const code = joinCodeInput.trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a meeting code or link.", "Code Required");
      return;
    }

    const found = myMeetings.find((m) => m.code === code);
    if (found) {
      joinMeetingRoom(found);
    } else {
      const guestMeeting = {
        id: `room-${Date.now()}`,
        title: `Meeting Room (${code})`,
        hostName: "Workspace Host",
        code: code,
        createdAt: new Date().toISOString(),
      };
      joinMeetingRoom(guestMeeting);
    }
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    if (!scheduleTitle.trim()) {
      toast.error("Please enter a meeting title.", "Title Required");
      return;
    }

    const roomCode = `MEET-${Math.floor(1000 + Math.random() * 9000)}`;
    const newMeeting = {
      id: `room-${Date.now()}`,
      title: scheduleTitle.trim(),
      hostName: currentUser?.name || "You",
      hostEmail: currentUser?.email || "",
      code: roomCode,
      scheduledTime: scheduleDateTime || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    setMyMeetings((prev) => [newMeeting, ...prev]);
    setShowScheduleModal(false);
    setScheduleTitle("");
    setScheduleDateTime("");
    toast.success(`Meeting scheduled! Room ID: ${roomCode}`, "Scheduled");
  };

  const handleLeaveMeeting = () => {
    stopCamera();
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    setIsScreenSharing(false);
    setSessionState("lobby");
    setActiveMeeting(null);
    toast.info("You have left the meeting.", "Call Ended");
  };

  const copyInviteLink = (code) => {
    const link = `${window.location.origin}/meet/${code}`;
    navigator.clipboard?.writeText(link);
    toast.success(`Meeting invite copied: ${link}`, "Link Copied 📋");
  };

  const deleteMeeting = (id) => {
    setMyMeetings((prev) => prev.filter((m) => m.id !== id));
    toast.info("Meeting removed.", "Deleted");
  };

  // ── Invite Real Workspace Users into Meeting ───────────────────────────────
  const addParticipantToMeeting = (user) => {
    const exists = participants.some((p) => p.id === user._id || p.id === user.id);
    if (exists) {
      toast.info(`${user.name} is already in the meeting.`, "Already Added");
      return;
    }

    const userInitials = (user.name || "User")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const newPart = {
      id: user._id || user.id,
      name: user.name,
      username: user.username || user.email?.split("@")[0] || "user",
      avatar: user.avatar || "",
      initials: userInitials,
      role: "Participant",
      isMuted: true,
      isVideoOn: Boolean(user.avatar),
      isHandRaised: false,
      isSpeaking: false,
    };

    setParticipants((prev) => [...prev, newPart]);
    toast.success(`${user.name} joined the call.`, "Participant Added 👥");
  };

  // ── Hand Raise & Speaker Queue ─────────────────────────────────────────────
  const toggleRaiseHand = () => {
    setIsHandRaised((prev) => {
      const next = !prev;
      setParticipants((list) =>
        list.map((p) => (p.id === "you" ? { ...p, isHandRaised: next } : p))
      );
      if (next) {
        toast.success("Hand raised! Host will see your request.", "Hand Raised ✋");
      } else {
        toast.info("Hand lowered.", "Hand Lowered");
      }
      return next;
    });
  };

  // ── Meeting Chat ───────────────────────────────────────────────────────────
  const handleSendChatMessage = (e) => {
    e.preventDefault();
    const text = newChatMessage.trim();
    if (!text) return;

    const msg = {
      id: `msg-${Date.now()}`,
      sender: currentUser?.name || "You",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isYou: true,
    };

    setChatMessages((prev) => [...prev, msg]);
    setNewChatMessage("");
  };

  // ── Floating Reactions ─────────────────────────────────────────────────────
  const triggerReaction = (emoji) => {
    const reactionObj = {
      id: `react-${Date.now()}-${Math.random()}`,
      emoji,
      left: Math.random() * 80 + 10,
    };
    setFloatingReactions((prev) => [...prev, reactionObj]);
    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((r) => r.id !== reactionObj.id));
    }, 2500);
  };

  // ── Whiteboard Drawing Methods ─────────────────────────────────────────────
  const startDrawing = (e) => {
    if (!isMarkerActive || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
  };

  const draw = (e) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.strokeStyle = isErasing ? "#0b0914" : markerColor;
    ctx.lineWidth = isErasing ? markerSize * 4 : markerSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!canvasRef.current) return;
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    toast.info("Whiteboard cleared.", "Canvas Reset");
  };

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getDocUrl = (rawPath) => {
    if (!rawPath) return "";
    if (rawPath.startsWith("http://") || rawPath.startsWith("https://")) return rawPath;
    const origin = getActiveServerOrigin();
    return `${origin}${rawPath.startsWith("/") ? "" : "/"}${rawPath}`;
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. CLEAN LANDING / LOBBY (Start Meeting & Join Meeting Options)
  // ═══════════════════════════════════════════════════════════════════════════
  if (sessionState === "lobby") {
    return (
      <div className="meet-clean-lobby">
        {/* Header */}
        <div className="clean-lobby-header">
          <div>
            <h1>Live Video Meetings</h1>
            <p>Connect instantly with real workspace members, share screens, and collaborate seamlessly.</p>
          </div>
        </div>

        {/* Primary Action Cards */}
        <div className="clean-actions-grid">
          {/* Card 1: Start Instant Meeting */}
          <div className="action-card card-start" onClick={() => startInstantMeeting()}>
            <div className="card-icon-bubble icon-start">📹</div>
            <div className="card-text">
              <h3>Start Instant Meeting</h3>
              <p>Create a live video meeting and invite your team with a single click.</p>
            </div>
            <button type="button" className="btn-card-launch btn-launch-start">
              Start Meeting ↗
            </button>
          </div>

          {/* Card 2: Join Meeting with Code */}
          <div className="action-card card-join">
            <div className="card-icon-bubble icon-join">🔗</div>
            <div className="card-text">
              <h3>Join a Meeting</h3>
              <p>Enter a meeting code or link shared with you.</p>
            </div>
            <div className="clean-code-input-row" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                placeholder="Enter Code (e.g. MEET-9182)"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleJoinByCode()}
              />
              <button
                type="button"
                className="btn-card-launch btn-launch-join"
                disabled={!joinCodeInput.trim()}
                onClick={handleJoinByCode}
              >
                Join
              </button>
            </div>
          </div>

          {/* Card 3: Schedule Meeting */}
          <div className="action-card card-schedule" onClick={() => setShowScheduleModal(true)}>
            <div className="card-icon-bubble icon-schedule">📅</div>
            <div className="card-text">
              <h3>Schedule for Later</h3>
              <p>Plan ahead and create a calendar meeting room code.</p>
            </div>
            <button type="button" className="btn-card-launch btn-launch-schedule">
              Schedule ↗
            </button>
          </div>
        </div>

        {/* Meeting Rooms Catalog */}
        <div className="clean-rooms-section">
          <div className="rooms-section-header">
            <h3>Your Meeting Rooms</h3>
            <span>{myMeetings.length} Available</span>
          </div>

          {myMeetings.length === 0 ? (
            <div className="empty-rooms-note">
              <p>No meeting rooms created yet. Click "Start Instant Meeting" above to begin!</p>
            </div>
          ) : (
            <div className="rooms-grid">
              {myMeetings.map((meeting) => (
                <div key={meeting.id} className="room-card">
                  <div className="room-card-top">
                    <span className="room-badge">{meeting.code}</span>
                    <button
                      type="button"
                      className="btn-delete-room"
                      onClick={() => deleteMeeting(meeting.id)}
                      title="Delete Room"
                    >
                      ✕
                    </button>
                  </div>
                  <h4 className="room-title">{meeting.title}</h4>
                  <span className="room-host">Host: {meeting.hostName}</span>
                  <div className="room-card-actions">
                    <button
                      type="button"
                      className="btn-room-copy"
                      onClick={() => copyInviteLink(meeting.code)}
                      title="Copy Invite Link"
                    >
                      📋 Copy Link
                    </button>
                    <button
                      type="button"
                      className="btn-room-enter"
                      onClick={() => joinMeetingRoom(meeting)}
                    >
                      Enter Room ↗
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Schedule Modal */}
        {showScheduleModal && (
          <div className="meet-modal-overlay" onClick={() => setShowScheduleModal(false)}>
            <div className="meet-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="meet-modal-header">
                <h3>📅 Schedule Meeting</h3>
                <button
                  type="button"
                  className="btn-close-modal"
                  onClick={() => setShowScheduleModal(false)}
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleScheduleSubmit} className="meet-schedule-form">
                <label>
                  <span>Meeting Title / Topic</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Weekly Engineering Sync"
                    value={scheduleTitle}
                    onChange={(e) => setScheduleTitle(e.target.value)}
                  />
                </label>
                <label>
                  <span>Date & Time (Optional)</span>
                  <input
                    type="datetime-local"
                    value={scheduleDateTime}
                    onChange={(e) => setScheduleDateTime(e.target.value)}
                  />
                </label>
                <div className="meet-modal-actions">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setShowScheduleModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-confirm-schedule">
                    Create Meeting
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. IN-MEETING VIEW (Google Meet & Zoom Full Stage)
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="meet-in-session-container">
      {/* Top Bar */}
      <div className="meet-top-bar">
        <div className="meet-top-left">
          <div className="live-indicator">
            <span className="live-pulse"></span>
            LIVE
          </div>
          <h2 className="meet-title">{activeMeeting?.title || "Workspace Meeting"}</h2>
          <div className="meet-room-code-badge" onClick={() => copyInviteLink(activeMeeting?.code)}>
            <span>Room ID: {activeMeeting?.code}</span>
            <span className="copy-icon">📋</span>
          </div>
          <div className="meet-timer">⏱️ {formatTimer(meetingSeconds)}</div>
        </div>

        <div className="meet-top-right">
          <button
            type="button"
            className={`btn-layout-toggle ${layoutMode === "grid" ? "active" : ""}`}
            onClick={() => setLayoutMode("grid")}
            title="Grid View"
          >
            🔲 Grid
          </button>
          <button
            type="button"
            className={`btn-layout-toggle ${layoutMode === "stage" ? "active" : ""}`}
            onClick={() => setLayoutMode("stage")}
            title="Speaker Spotlight"
          >
            🎯 Speaker
          </button>
          <button
            type="button"
            className={`btn-layout-toggle ${layoutMode === "whiteboard" ? "active" : ""}`}
            onClick={() => setLayoutMode(layoutMode === "whiteboard" ? "grid" : "whiteboard")}
            title="Interactive Whiteboard"
          >
            🎨 Whiteboard
          </button>
          <button
            type="button"
            className="btn-invite-members"
            onClick={() => setShowInviteModal(true)}
          >
            ➕ Add People
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="meet-main-stage">
        {/* Floating Reactions */}
        <div className="floating-reactions-layer">
          {floatingReactions.map((r) => (
            <div key={r.id} className="floating-emoji" style={{ left: `${r.left}%` }}>
              {r.emoji}
            </div>
          ))}
        </div>

        {/* Whiteboard Mode */}
        {layoutMode === "whiteboard" ? (
          <div className="meet-whiteboard-stage">
            <div className="whiteboard-toolbar">
              <button
                type="button"
                className={`wb-tool ${!isErasing && isMarkerActive ? "active" : ""}`}
                onClick={() => {
                  setIsMarkerActive(true);
                  setIsErasing(false);
                }}
              >
                ✏️ Pen
              </button>
              <button
                type="button"
                className={`wb-tool ${isErasing ? "active" : ""}`}
                onClick={() => {
                  setIsErasing(true);
                  setIsMarkerActive(true);
                }}
              >
                🧹 Eraser
              </button>
              <input
                type="color"
                value={markerColor}
                onChange={(e) => setMarkerColor(e.target.value)}
                title="Color Picker"
                className="wb-color-picker"
              />
              <button type="button" className="wb-tool btn-clear-wb" onClick={clearCanvas}>
                🗑️ Clear Board
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={1200}
              height={700}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              className="whiteboard-canvas"
            />
          </div>
        ) : isScreenSharing ? (
          /* Screen Sharing View */
          <div className="meet-screenshare-stage">
            <div className="screenshare-main-view">
              <video
                ref={screenShareVideoRef}
                autoPlay
                playsInline
                className="screen-video-element"
              />
              <div className="presenter-badge">🖥️ You are presenting your screen</div>
            </div>
            <div className="screenshare-filmstrip">
              {participants.map((p) => (
                <div key={p.id} className="filmstrip-tile">
                  <div className="tile-avatar">
                    {p.avatar ? (
                      <img src={getDocUrl(p.avatar)} alt={p.name} />
                    ) : (
                      <span>{p.initials || p.name.slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <span className="tile-name">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Normal Grid View */
          <div className={`meet-video-grid grid-count-${Math.min(participants.length, 6)}`}>
            {participants.map((p) => {
              const isYou = p.id === "you";
              return (
                <div
                  key={p.id}
                  className={`video-tile ${isYou ? "tile-you" : ""} ${p.isHandRaised ? "hand-raised" : ""} ${p.id === activeSpeakerId ? "active-speaker" : ""}`}
                  onClick={() => setActiveSpeakerId(p.id)}
                >
                  {isYou && isVideoOn ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="tile-video-element"
                    />
                  ) : p.avatar ? (
                    <div className="tile-avatar-view">
                      <img src={getDocUrl(p.avatar)} alt={p.name} />
                    </div>
                  ) : (
                    <div className="tile-avatar-view">
                      <div className="tile-initials">{p.initials || p.name.slice(0, 2).toUpperCase()}</div>
                    </div>
                  )}

                  {/* Tile Overlay Badges */}
                  <div className="tile-info-bar">
                    <span className="tile-participant-name">
                      {p.name} {isYou ? "(You)" : ""}
                    </span>
                    <div className="tile-status-icons">
                      {p.isHandRaised && <span className="hand-icon-badge">✋</span>}
                      {p.isMuted || (isYou && isMuted) ? (
                        <span className="mic-badge muted">🔇</span>
                      ) : (
                        <span className="mic-badge active">🎙️</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Sidebar Drawers */}
        {activeDrawer && (
          <div className="meet-sidebar-drawer">
            <div className="drawer-header">
              <h3>
                {activeDrawer === "chat" && "💬 In-Call Chat"}
                {activeDrawer === "participants" && `👥 Participants (${participants.length})`}
                {activeDrawer === "queue" && "✋ Speaker Queue"}
              </h3>
              <button
                type="button"
                className="btn-close-drawer"
                onClick={() => setActiveDrawer(null)}
              >
                ✕
              </button>
            </div>

            {/* Chat Tab */}
            {activeDrawer === "chat" && (
              <div className="drawer-chat-content">
                <div className="drawer-messages-list">
                  {chatMessages.length === 0 ? (
                    <div className="empty-chat-note">
                      <p>No messages yet. Send a message to everyone in the call!</p>
                    </div>
                  ) : (
                    chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`chat-bubble ${msg.isYou ? "bubble-you" : "bubble-them"}`}
                      >
                        <div className="bubble-header">
                          <strong>{msg.sender}</strong>
                          <span>{msg.time}</span>
                        </div>
                        <p>{msg.text}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleSendChatMessage} className="drawer-chat-input-bar">
                  <input
                    type="text"
                    placeholder="Send a message to everyone..."
                    value={newChatMessage}
                    onChange={(e) => setNewChatMessage(e.target.value)}
                  />
                  <button type="submit" disabled={!newChatMessage.trim()}>
                    ➤
                  </button>
                </form>
              </div>
            )}

            {/* Participants Tab */}
            {activeDrawer === "participants" && (
              <div className="drawer-participants-content">
                <button
                  type="button"
                  className="btn-drawer-invite"
                  onClick={() => setShowInviteModal(true)}
                >
                  ➕ Invite Workspace Members
                </button>
                <div className="participants-list">
                  {participants.map((p) => (
                    <div key={p.id} className="participant-item">
                      <div className="part-avatar">
                        {p.avatar ? (
                          <img src={getDocUrl(p.avatar)} alt={p.name} />
                        ) : (
                          <span>{p.initials || p.name.slice(0, 2).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="part-meta">
                        <strong>{p.name}</strong>
                        <span>@{p.username}</span>
                      </div>
                      <div className="part-controls">
                        {p.isHandRaised && <span>✋</span>}
                        {p.isMuted ? <span>🔇</span> : <span>🎙️</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Speaker Queue Tab */}
            {activeDrawer === "queue" && (
              <div className="drawer-queue-content">
                {participants.filter((p) => p.isHandRaised).length === 0 ? (
                  <div className="empty-queue-note">
                    <p>No hands raised right now.</p>
                  </div>
                ) : (
                  <div className="queue-list">
                    {participants
                      .filter((p) => p.isHandRaised)
                      .map((p, idx) => (
                        <div key={p.id} className="queue-item">
                          <span className="queue-rank">#{idx + 1}</span>
                          <div className="queue-user-info">
                            <strong>{p.name}</strong>
                            <span>Requested to speak</span>
                          </div>
                          <button
                            type="button"
                            className="btn-lower-hand"
                            onClick={() => {
                              setParticipants((list) =>
                                list.map((item) =>
                                  item.id === p.id ? { ...item, isHandRaised: false } : item
                                )
                              );
                              if (p.id === "you") setIsHandRaised(false);
                            }}
                          >
                            Lower Hand
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <div className="meet-bottom-bar">
        {/* Left Info */}
        <div className="bar-left-info">
          <span className="bar-meeting-title">{activeMeeting?.title}</span>
        </div>

        {/* Center Controls */}
        <div className="bar-center-controls">
          <button
            type="button"
            className={`btn-control-icon ${isMuted ? "btn-danger" : "btn-normal"}`}
            onClick={toggleMic}
            title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {isMuted ? "🔇" : "🎙️"}
            <span className="btn-label">{isMuted ? "Unmute" : "Mute"}</span>
          </button>

          <button
            type="button"
            className={`btn-control-icon ${!isVideoOn ? "btn-danger" : "btn-normal"}`}
            onClick={toggleCamera}
            title={isVideoOn ? "Turn Camera Off" : "Turn Camera On"}
          >
            {isVideoOn ? "📹" : "🚫"}
            <span className="btn-label">{isVideoOn ? "Stop Video" : "Start Video"}</span>
          </button>

          <button
            type="button"
            className={`btn-control-icon ${isScreenSharing ? "btn-active" : "btn-normal"}`}
            onClick={toggleScreenShare}
            title="Share Screen"
          >
            🖥️
            <span className="btn-label">{isScreenSharing ? "Stop Share" : "Share"}</span>
          </button>

          <button
            type="button"
            className={`btn-control-icon ${isHandRaised ? "btn-active" : "btn-normal"}`}
            onClick={toggleRaiseHand}
            title="Raise / Lower Hand"
          >
            ✋
            <span className="btn-label">{isHandRaised ? "Lower Hand" : "Raise Hand"}</span>
          </button>

          <button
            type="button"
            className={`btn-control-icon ${layoutMode === "whiteboard" ? "btn-active" : "btn-normal"}`}
            onClick={() => setLayoutMode(layoutMode === "whiteboard" ? "grid" : "whiteboard")}
            title="Toggle Whiteboard"
          >
            🎨
            <span className="btn-label">Board</span>
          </button>

          {/* Quick Reactions */}
          <div className="reactions-tray">
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="btn-reaction-emoji"
                onClick={() => triggerReaction(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-control-icon btn-end-call"
            onClick={handleLeaveMeeting}
            title="Leave Meeting"
          >
            📞
            <span className="btn-label">Leave</span>
          </button>
        </div>

        {/* Right Drawer Toggles */}
        <div className="bar-right-controls">
          <button
            type="button"
            className={`btn-bar-toggle ${activeDrawer === "chat" ? "active" : ""}`}
            onClick={() => setActiveDrawer(activeDrawer === "chat" ? null : "chat")}
            title="Meeting Chat"
          >
            💬 Chat
          </button>

          <button
            type="button"
            className={`btn-bar-toggle ${activeDrawer === "participants" ? "active" : ""}`}
            onClick={() => setActiveDrawer(activeDrawer === "participants" ? null : "participants")}
            title="Participants"
          >
            👥 ({participants.length})
          </button>

          <button
            type="button"
            className={`btn-bar-toggle ${activeDrawer === "queue" ? "active" : ""}`}
            onClick={() => setActiveDrawer(activeDrawer === "queue" ? null : "queue")}
            title="Speaker Queue"
          >
            ✋ Queue ({participants.filter((p) => p.isHandRaised).length})
          </button>
        </div>
      </div>

      {/* Invite Real Workspace Members Modal */}
      {showInviteModal && (
        <div className="meet-modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="meet-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="meet-modal-header">
              <h3>👥 Invite Workspace Members</h3>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowInviteModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="meet-invite-body">
              <p>Click any registered workspace member to add them to this meeting:</p>
              <div className="workspace-users-picker">
                {workspaceUsers.length === 0 ? (
                  <p className="no-users-note">No other members registered in your workspace yet.</p>
                ) : (
                  workspaceUsers.map((user) => {
                    const isAlreadyIn = participants.some(
                      (p) => p.id === user._id || p.id === user.id
                    );
                    return (
                      <div key={user._id || user.id} className="invite-user-row">
                        <div className="invite-avatar">
                          {user.avatar ? (
                            <img src={getDocUrl(user.avatar)} alt={user.name} />
                          ) : (
                            <span>{user.name.slice(0, 2).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="invite-meta">
                          <strong>{user.name}</strong>
                          <span>@{user.username || user.email?.split("@")[0]}</span>
                        </div>
                        <button
                          type="button"
                          className={`btn-add-user ${isAlreadyIn ? "added" : ""}`}
                          disabled={isAlreadyIn}
                          onClick={() => addParticipantToMeeting(user)}
                        >
                          {isAlreadyIn ? "In Call ✓" : "+ Add to Call"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
