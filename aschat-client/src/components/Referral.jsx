import React, { useState, useMemo } from "react";
import { useToast } from "../context/ToastContext";
import "./Referral.css";

export default function Referral({ currentUser, onNavigate }) {
  const toast = useToast();
  const origin = typeof window !== "undefined" ? window.location.origin : "https://rbtchat.com";

  const username = currentUser?.username || currentUser?.name?.toLowerCase().replace(/\s+/g, "") || "user";
  const userId = currentUser?._id || currentUser?.id || "2026";
  const refCode = `RBT-${username.toUpperCase()}-${userId.toString().slice(-4).toUpperCase()}`;
  const referralLink = `${origin}/?ref=${refCode}`;

  const [inviteEmail, setInviteEmail] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // Referral History List
  const [referrals, setReferrals] = useState([
    {
      id: "REF-9812",
      name: "Marcus Sterling",
      email: "marcus.s@example.com",
      date: new Date(Date.now() - 3600000 * 24 * 2).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      creditsAwarded: 100,
      status: "completed",
    },
    {
      id: "REF-8745",
      name: "Elena Vance",
      email: "elena.v@example.com",
      date: new Date(Date.now() - 3600000 * 24 * 5).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      creditsAwarded: 100,
      status: "completed",
    },
    {
      id: "REF-7412",
      name: "Devon Chen",
      email: "devon.c@example.com",
      date: new Date(Date.now() - 3600000 * 24 * 7).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      creditsAwarded: 100,
      status: "completed",
    },
    {
      id: "REF-6204",
      name: "Aria Sharma",
      email: "aria.sharma@example.com",
      date: new Date(Date.now() - 3600000 * 24 * 10).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      creditsAwarded: 0,
      status: "pending",
    },
  ]);

  // Copy to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied to clipboard!", "Link Copied 📋");
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(refCode);
    toast.success(`Referral code ${refCode} copied!`, "Code Copied 🏷️");
  };

  // Social Share Handlers
  const shareMessage = `Join me on RBTChat — the ultimate team communication & AI workspace! Use my referral code ${refCode} to get 50 bonus credits on signup: ${referralLink}`;

  const handleShareWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
    window.open(url, "_blank");
  };

  const handleShareTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(`Join me on RBTChat! Use code ${refCode} for 50 bonus credits:`)}`;
    window.open(url, "_blank");
  };

  const handleShareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}`;
    window.open(url, "_blank");
  };

  const handleShareLinkedIn = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`;
    window.open(url, "_blank");
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent("You're invited to join RBTChat Workspace");
    const body = encodeURIComponent(
      `Hey,\n\nI'm inviting you to join RBTChat — an all-in-one platform with ultra-fast chatting, AI assistant, live video meetings, and credits.\n\nSign up using my referral link:\n${referralLink}\n\nReferral Code: ${refCode}\n\nYou will get 50 welcome credits upon joining!\n\nCheers!`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join RBTChat Workspace",
          text: `Join me on RBTChat! Use my referral code ${refCode} to get 50 bonus credits.`,
          url: referralLink,
        });
      } catch (e) {
        if (e.name !== "AbortError") {
          toast.info("Native share dismissed.");
        }
      }
    } else {
      handleCopyLink();
    }
  };

  // Send Direct Email Invite
  const handleSendInvite = (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !inviteEmail.includes("@")) {
      toast.error("Please enter a valid email address.", "Invalid Email");
      return;
    }

    setIsSendingEmail(true);

    setTimeout(() => {
      const newRef = {
        id: `REF-${Math.floor(1000 + Math.random() * 9000)}`,
        name: inviteEmail.split("@")[0],
        email: inviteEmail.trim(),
        date: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        creditsAwarded: 0,
        status: "pending",
      };

      setReferrals((prev) => [newRef, ...prev]);
      setIsSendingEmail(false);
      setInviteEmail("");
      toast.success(
        `Invitation sent to ${inviteEmail}! They will receive 50 bonus credits on signup.`,
        "Invite Sent ✉️"
      );
    }, 600);
  };

  // Filtered referrals
  const filteredReferrals = useMemo(() => {
    return referrals.filter((item) => {
      if (activeFilter === "completed" && item.status !== "completed") return false;
      if (activeFilter === "pending" && item.status !== "pending") return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(query) ||
          item.email.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [referrals, activeFilter, searchQuery]);

  const totalEarnedCredits = referrals
    .filter((r) => r.status === "completed")
    .reduce((sum, r) => sum + r.creditsAwarded, 0);

  const completedCount = referrals.filter((r) => r.status === "completed").length;

  return (
    <div className="referral-page-container">
      {/* ── Top Header ── */}
      <div className="referral-header">
        <div className="referral-header-text">
          <div className="referral-title-row">
            <h1>Refer Friends &amp; Share RBTChat</h1>
            <span className="reward-badge">🎁 100 Credits / Friend</span>
          </div>
          <p>
            Share your unique referral link to invite friends, coworkers, and teammates. Earn 100 Credits (₹100) whenever someone joins!
          </p>
        </div>

        <div className="referral-header-actions">
          <button
            type="button"
            className="btn-header-share"
            onClick={handleNativeShare}
          >
            ↗ Share App Link
          </button>
          <button
            type="button"
            className="btn-header-wallet"
            onClick={() => onNavigate?.("wallet")}
          >
            👛 View Wallet Balance
          </button>
        </div>
      </div>

      {/* ── Referral Stats KPI Grid ── */}
      <div className="referral-kpi-grid">
        <div className="referral-hero-card">
          <div className="hero-card-header">
            <span className="hero-card-label">TOTAL REFERRAL REWARDS</span>
            <span className="hero-status-pill">Active Program</span>
          </div>
          <div className="hero-main-val">
            <span className="hero-credits-num">{totalEarnedCredits.toLocaleString()}</span>
            <span className="hero-credits-unit">Credits Earned</span>
          </div>
          <div className="hero-inr-equiv">
            Directly credited to your Wallet (<strong>₹{totalEarnedCredits.toLocaleString()} INR</strong>)
          </div>
          <div className="hero-card-buttons">
            <button type="button" className="btn-hero-copy" onClick={handleCopyLink}>
              📋 Copy My Referral Link
            </button>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-box icon-friends">👥</div>
          <div className="stat-info">
            <span className="stat-label">FRIENDS INVITED</span>
            <strong className="stat-value">{referrals.length} Invited</strong>
            <span className="stat-sub">{completedCount} Joined &amp; Verified</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-box icon-bonus">💰</div>
          <div className="stat-info">
            <span className="stat-label">REWARD PER INVITE</span>
            <strong className="stat-value">100 Credits</strong>
            <span className="stat-sub">1 Credit = ₹1 INR standard</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-box icon-friend-bonus">🎉</div>
          <div className="stat-info">
            <span className="stat-label">FRIEND WELCOME BONUS</span>
            <strong className="stat-value">50 Credits</strong>
            <span className="stat-sub">Credited immediately on signup</span>
          </div>
        </div>
      </div>

      {/* ── Share Your Link Section ── */}
      <div className="share-link-card">
        <div className="share-card-header">
          <div className="share-title-box">
            <h3>Your Unique Referral Link &amp; Code</h3>
            <p>Friends who join using your link or code automatically receive 50 bonus credits.</p>
          </div>
          <div className="ref-code-box">
            <span className="ref-code-label">REFERRAL CODE:</span>
            <strong className="ref-code-val">{refCode}</strong>
            <button type="button" className="btn-copy-code" onClick={handleCopyCode} title="Copy Code">
              Copy
            </button>
          </div>
        </div>

        <div className="link-input-row">
          <div className="referral-link-box">
            <span className="link-icon">🔗</span>
            <input type="text" readOnly value={referralLink} className="link-text-input" />
            <button type="button" className="btn-copy-link" onClick={handleCopyLink}>
              Copy Link
            </button>
          </div>
        </div>

        {/* Social Share Channels */}
        <div className="social-share-row">
          <span className="social-share-label">Quick Share:</span>
          <div className="social-buttons-grid">
            <button
              type="button"
              className="btn-social btn-whatsapp"
              onClick={handleShareWhatsApp}
            >
              💬 WhatsApp
            </button>
            <button
              type="button"
              className="btn-social btn-telegram"
              onClick={handleShareTelegram}
            >
              ✈️ Telegram
            </button>
            <button
              type="button"
              className="btn-social btn-twitter"
              onClick={handleShareTwitter}
            >
              🐦 X (Twitter)
            </button>
            <button
              type="button"
              className="btn-social btn-linkedin"
              onClick={handleShareLinkedIn}
            >
              💼 LinkedIn
            </button>
            <button
              type="button"
              className="btn-social btn-email"
              onClick={handleShareEmail}
            >
              ✉️ Email
            </button>
            <button
              type="button"
              className="btn-social btn-native"
              onClick={handleNativeShare}
            >
              📱 More...
            </button>
          </div>
        </div>
      </div>

      {/* ── Direct Email Invite Bar ── */}
      <div className="direct-invite-card">
        <div className="direct-invite-copy">
          <h4>Directly Invite via Email</h4>
          <p>We'll send a personal invitation link with your referral code.</p>
        </div>
        <form onSubmit={handleSendInvite} className="direct-invite-form">
          <input
            type="email"
            placeholder="colleague@company.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
            className="invite-email-input"
          />
          <button type="submit" className="btn-send-invite" disabled={isSendingEmail}>
            {isSendingEmail ? "Sending..." : "Send Invite ➔"}
          </button>
        </form>
      </div>

      {/* ── How it works Steps ── */}
      <div className="how-it-works-card">
        <h3 className="how-title">How Does the Referral Program Work?</h3>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-num">1</div>
            <h4>Share Your Link</h4>
            <p>Send your personal link or referral code to friends via WhatsApp, Telegram, or Email.</p>
          </div>

          <div className="step-card">
            <div className="step-num">2</div>
            <h4>Friend Joins RBTChat</h4>
            <p>Your friend registers their account and automatically unlocks 50 welcome credits.</p>
          </div>

          <div className="step-card">
            <div className="step-num">3</div>
            <h4>Earn 100 Credits (₹100)</h4>
            <p>100 Credits are instantly credited to your wallet balance to use or transfer anywhere!</p>
          </div>
        </div>
      </div>

      {/* ── Referral Ledger & History ── */}
      <div className="referral-ledger-card">
        <div className="ledger-header">
          <div className="ledger-title-box">
            <h3>Invited Friends &amp; Referral Ledger</h3>
            <p>Track signups, invite status, and reward history in real time.</p>
          </div>

          <div className="ledger-controls">
            <div className="ledger-search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search friend name, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="ledger-filter-tabs">
              <button
                type="button"
                className={`filter-btn ${activeFilter === "all" ? "active" : ""}`}
                onClick={() => setActiveFilter("all")}
              >
                All ({referrals.length})
              </button>
              <button
                type="button"
                className={`filter-btn ${activeFilter === "completed" ? "active" : ""}`}
                onClick={() => setActiveFilter("completed")}
              >
                Completed ({completedCount})
              </button>
              <button
                type="button"
                className={`filter-btn ${activeFilter === "pending" ? "active" : ""}`}
                onClick={() => setActiveFilter("pending")}
              >
                Pending ({referrals.length - completedCount})
              </button>
            </div>
          </div>
        </div>

        <div className="ledger-table-container">
          {filteredReferrals.length === 0 ? (
            <div className="ledger-empty-state">
              <span className="empty-icon">👥</span>
              <p>No referrals found matching your filter.</p>
            </div>
          ) : (
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>REFERRAL ID</th>
                  <th>FRIEND / RECIPIENT</th>
                  <th>INVITE DATE</th>
                  <th>STATUS</th>
                  <th>REWARD EARNED</th>
                </tr>
              </thead>
              <tbody>
                {filteredReferrals.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="ref-id-badge">{item.id}</span>
                    </td>
                    <td>
                      <div className="ref-user-cell">
                        <strong>{item.name}</strong>
                        <span>{item.email}</span>
                      </div>
                    </td>
                    <td>
                      <span className="ref-date">{item.date}</span>
                    </td>
                    <td>
                      {item.status === "completed" ? (
                        <span className="status-badge status-completed">
                          ✓ Joined &amp; Verified
                        </span>
                      ) : (
                        <span className="status-badge status-pending">
                          ⏳ Registration Pending
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="reward-cell">
                        {item.status === "completed" ? (
                          <strong className="reward-positive">
                            +{item.creditsAwarded} Credits (+₹{item.creditsAwarded})
                          </strong>
                        ) : (
                          <span className="reward-pending">Pending Signup</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
