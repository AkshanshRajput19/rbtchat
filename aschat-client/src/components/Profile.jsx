import "./Profile.css";
import { useState } from "react";
import AvatarViewer from "./AvatarViewer";
import { getActiveServerOrigin, updateUserProfile, checkUsernameAvailability } from "../api";
import { useToast } from "../context/ToastContext";

function Profile({ currentUser, onProfileSave, onBack }) {
  const toast = useToast();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [name, setName] = useState(currentUser?.name || "");
  const [username, setUsername] = useState(currentUser?.username || "");
  const [email] = useState(currentUser?.email || "");
  const [about, setAbout] = useState(currentUser?.about || "");
  const [saving, setSaving] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState({ available: null, message: "" });

  const avatarUrl = currentUser?.avatar
    ? `${getActiveServerOrigin()}/uploads/avatars/${currentUser.avatar}`
    : null;

  const handleUsernameChange = async (val) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    setUsername(clean);

    if (clean === currentUser?.username) {
      setUsernameStatus({ available: true, message: "Your current username" });
      return;
    }

    if (clean.length < 3) {
      setUsernameStatus({ available: false, message: "Minimum 3 characters required" });
      return;
    }

    try {
      const res = await checkUsernameAvailability(clean);
      if (res?.available) {
        setUsernameStatus({ available: true, message: `@${clean} is available!` });
      } else {
        setUsernameStatus({ available: false, message: res?.message || "Username is already taken" });
      }
    } catch {
      // Fallback
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast?.warning?.("Please enter your name.", "Required Field");
      return;
    }

    if (username && usernameStatus.available === false && username !== currentUser?.username) {
      toast?.warning?.("Please choose a unique available username.", "Username Unavailable");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        username: username.trim(),
        about: about.trim(),
      };
      const res = await updateUserProfile(payload);
      if (res?.user) {
        onProfileSave?.(res.user);
      } else {
        onProfileSave?.({ ...currentUser, ...payload });
      }
      toast?.success?.("Profile updated successfully!", "Saved");
    } catch (err) {
      const msg = err.response?.data?.message || "Could not update profile.";
      toast?.error?.(msg, "Error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <button type="button" className="back-btn" onClick={onBack}>←</button>
        <h2>Edit Profile</h2>
      </div>

      <div className="profile-content">
        <div className="profile-avatar">
          <div className="avatar-circle" onClick={() => avatarUrl && setViewerOpen(true)}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="avatar"
                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            )}
          </div>

          <a
            href={`${getActiveServerOrigin()}/pwa-packages/rbtchat-pwa-latest.zip`}
            className="change-photo-btn"
            style={{ marginLeft: 12, textDecoration: "none", display: "inline-flex", alignItems: "center" }}
          >
            Download App
          </a>
          <AvatarViewer src={avatarUrl} open={viewerOpen} onClose={() => setViewerOpen(false)} />
        </div>

        <div className="profile-section">
          <label>Full Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />
        </div>

        <div className="profile-section">
          <label>
            Unique Username (@handle) *
            {usernameStatus.message && (
              <span
                style={{
                  marginLeft: 10,
                  fontSize: 12,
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
                left: 14,
                fontWeight: 800,
                color: "#ec4899",
                fontSize: 15,
              }}
            >
              @
            </span>
            <input
              type="text"
              style={{ paddingLeft: 34 }}
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              placeholder="unique_username (e.g. akshansh19)"
            />
          </div>
          <span style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 4, display: "block" }}>
            Unique identifier for direct mentions, search, and your profile URL.
          </span>
        </div>

        <div className="profile-section">
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            disabled
            style={{ opacity: 0.7, cursor: "not-allowed" }}
          />
        </div>

        <div className="profile-section">
          <label>About You</label>
          <textarea
            rows="4"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Tell everyone about yourself..."
          ></textarea>
        </div>

        <button
          type="button"
          className="save-profile-btn"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving Changes..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

export default Profile;