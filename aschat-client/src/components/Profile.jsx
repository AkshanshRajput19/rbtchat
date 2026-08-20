import "./Profile.css";
import { useState } from "react";
import AvatarViewer from "./AvatarViewer";
import { getActiveServerOrigin } from "../api";

function Profile({ currentUser }) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const avatarUrl = currentUser?.avatar
    ? `${getActiveServerOrigin()}/uploads/avatars/${currentUser.avatar}`
    : null;
  return (
    <div className="profile-page">

      <div className="profile-header">
        <button className="back-btn">←</button>
        <h2>Edit Profile</h2>
      </div>

      <div className="profile-content">

        <div className="profile-avatar">
          <div className="avatar-circle" onClick={() => avatarUrl && setViewerOpen(true)}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="avatar" style={{width:"100%",height:"100%",borderRadius:"50%",objectFit:"cover"}} />
            ) : (
              currentUser.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            )}
          </div>

          <button className="change-photo-btn">
            Change Photo
          </button>
          <a
            href={`${getActiveServerOrigin()}/pwa-packages/rbtchat-pwa-latest.zip`}
            className="change-photo-btn"
            style={{ marginLeft: 12, textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            Download App
          </a>
          <AvatarViewer src={avatarUrl} open={viewerOpen} onClose={() => setViewerOpen(false)} />
        </div>

        <div className="profile-section">

          <label>Name</label>

          <input
            type="text"
            defaultValue={currentUser.name}
          />

        </div>

        <div className="profile-section">

          <label>Email</label>

          <input
            type="email"
            defaultValue={currentUser.email}
          />

        </div>

        <div className="profile-section">

          <label>About</label>

          <textarea
            rows="4"
            placeholder="Tell everyone about yourself..."
          ></textarea>

        </div>

        <button className="save-profile-btn">
          Save Changes
        </button>

      </div>

    </div>
  );
}

export default Profile;