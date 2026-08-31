import { useState } from "react";
import "./Tools.css";
import {
  WhatsAppAdvertiseModal,
  WhatsAppCatalogueModal,
  WhatsAppGreetingModal,
  WhatsAppAwayModal,
  WhatsAppQuickRepliesModal,
  WhatsAppVerifiedModal,
  WhatsAppListsModal,
} from "./WhatsAppFeatures";

function VerifiedIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l7 3v6c0 4.8-3 7.9-7 9-4-1.1-7-4.2-7-9V6l7-3z" />
      <path d="m9.5 12 1.8 1.8 3.7-4.1" />
    </svg>
  );
}

function AgentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="7" width="14" height="11" rx="4" />
      <path d="M9 12h.01M15 12h.01M12 3v4M9 18v2M15 18v2" />
    </svg>
  );
}

function CatalogueIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 5.5A2.5 2.5 0 0 1 8.5 3H19v15.5A2.5 2.5 0 0 0 16.5 16H6z" />
      <path d="M6 5.5v13A2.5 2.5 0 0 0 8.5 21H19M10 8h5M10 12h5" />
    </svg>
  );
}

function AdvertiseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 13h3l8 4V7l-8 4H4z" />
      <path d="M7 13v4a2 2 0 0 0 2 2h1M18 9a4 4 0 0 1 0 6" />
    </svg>
  );
}

function PaymentsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <path d="M3 10h18M8 14h2.5" />
    </svg>
  );
}

function ListsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 7h10M9 12h10M9 17h10" />
      <path d="M5 7h.01M5 12h.01M5 17h.01" />
    </svg>
  );
}

function GreetingIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16v9H8l-4 4V6z" />
      <path d="M8.5 10.5h7" />
    </svg>
  );
}

function AwayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}

function QuickReplyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H9l-5 4v-4z" />
      <path d="M9 10h6M9 13h4" />
    </svg>
  );
}

const TOOLS_CONFIG = [
  {
    id: "verified",
    label: "RBT Verified",
    description: "Review trust status, verification health, and workspace identity checks in one place.",
    category: "Trust",
    note: "Identity and compliance",
    tone: "violet",
    Icon: VerifiedIcon,
    actionType: "modal",
  },
  {
    id: "ai_agent",
    label: "AI Agent",
    description: "Configure assistant behavior, prompts, and automation controls for your team.",
    category: "Automation",
    note: "Smart workspace support",
    tone: "blue",
    Icon: AgentIcon,
    actionType: "navigate",
    targetPage: "ai",
  },
  {
    id: "catalogue",
    label: "Catalogue",
    description: "Manage products, service listings, and structured inventory without leaving the workspace.",
    category: "Commerce",
    note: "Offers and inventory",
    tone: "amber",
    Icon: CatalogueIcon,
    actionType: "modal",
  },
  {
    id: "advertise",
    label: "Advertise",
    description: "Launch and monitor campaigns with faster access to promotion-focused workspace actions.",
    category: "Growth",
    note: "Campaign operations",
    tone: "rose",
    Icon: AdvertiseIcon,
    actionType: "modal",
  },
  {
    id: "payments",
    label: "Payments",
    description: "Track billing options, transactions, and collection workflows with a cleaner overview.",
    category: "Finance",
    note: "Billing and history",
    tone: "emerald",
    Icon: PaymentsIcon,
    actionType: "navigate",
    targetPage: "paymentHistory",
  },
  {
    id: "lists",
    label: "Lists",
    description: "Keep saved collections and reusable workspace groups organized for quick follow-up.",
    category: "Organization",
    note: "Saved segments",
    tone: "slate",
    Icon: ListsIcon,
    actionType: "modal",
  },
  {
    id: "greeting",
    label: "Greeting Messages",
    description: "Prepare welcome flows so every new chat starts with the right tone and context.",
    category: "Automation",
    note: "First-response setup",
    tone: "violet",
    Icon: GreetingIcon,
    actionType: "modal",
  },
  {
    id: "away",
    label: "Away Messages",
    description: "Control auto-replies for offline periods and keep response expectations clear.",
    category: "Automation",
    note: "Availability handling",
    tone: "blue",
    Icon: AwayIcon,
    actionType: "modal",
  },
  {
    id: "quick_replies",
    label: "Quick Replies",
    description: "Save repeatable answers for support, sales, and operations to respond faster.",
    category: "Automation",
    note: "Reusable response library",
    tone: "amber",
    Icon: QuickReplyIcon,
    actionType: "modal",
  },
];

const overview = [
  {
    label: "Available tools",
    value: String(TOOLS_CONFIG.length).padStart(2, "0"),
  },
  {
    label: "Automation modules",
    value: String(
      TOOLS_CONFIG.filter((tool) => tool.category === "Automation").length
    ).padStart(2, "0"),
  },
  {
    label: "Workspace areas",
    value: String(new Set(TOOLS_CONFIG.map((tool) => tool.category)).size).padStart(
      2,
      "0"
    ),
  },
];

function Tools({ currentUser, onNavigate }) {
  const [activeModal, setActiveModal] = useState(null);

  const handleToolClick = (tool) => {
    if (tool.actionType === "navigate" && tool.targetPage) {
      onNavigate?.(tool.targetPage);
    } else {
      setActiveModal(tool.id);
    }
  };

  return (
    <div className="tools-page">
      <div className="tools-shell">
        <section className="tools-hero">
          <div className="tools-hero-copy">
            <p className="tools-eyebrow">Workspace toolkit</p>
            <h1>Tools</h1>
            <p className="tools-lead">
              Quick access to verification, automation, commerce, and response
              controls in a layout that scales cleanly across laptop and desktop
              screens.
            </p>
            <div className="tools-hero-chips" aria-label="Tools overview">
              <span>Interactive tools</span>
              <span>Light and dark ready</span>
              <span>Workspace organized</span>
            </div>
          </div>

          <div className="tools-overview-panel">
            {overview.map((item) => (
              <div key={item.label} className="tools-overview-card">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="tools-section">
          <div className="tools-section-head">
            <div>
              <p className="tools-section-kicker">Workspace Modules</p>
              <h2>Click any tool module to configure or launch</h2>
            </div>
            <p>
              Each module is fully interactive, adapts to the active theme, and
              opens live controls directly on demand.
            </p>
          </div>

          <div className="tools-grid">
            {TOOLS_CONFIG.map((tool) => {
              const { Icon, label, description, category, note, tone } = tool;
              return (
                <article
                  key={label}
                  className={`tools-card tools-card--${tone}`}
                  onClick={() => handleToolClick(tool)}
                  style={{ cursor: "pointer" }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleToolClick(tool);
                    }
                  }}
                >
                  <div className="tools-card-top">
                    <span className="tools-card-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <div className="tools-card-meta">
                      <span className="tools-card-category">{category}</span>
                      <span className="tools-card-note">{note}</span>
                    </div>
                  </div>

                  <div className="tools-card-copy">
                    <strong>{label}</strong>
                    <p>{description}</p>
                  </div>

                  <div style={{ marginTop: "auto", paddingTop: 14 }}>
                    <button
                      type="button"
                      className="tools-launch-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToolClick(tool);
                      }}
                      style={{
                        width: "100%",
                        padding: "9px 16px",
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, #ec4899 0%, #a855f7 100%)",
                        border: "none",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: "13px",
                        cursor: "pointer",
                        boxShadow: "0 4px 14px rgba(236,72,153,0.35)",
                      }}
                    >
                      {tool.actionType === "navigate" ? "Launch Module →" : "Open & Configure ⚙️"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* ── Interactive Modals for WhatsApp Tools ── */}
      <WhatsAppVerifiedModal
        open={activeModal === "verified"}
        onClose={() => setActiveModal(null)}
        currentUser={currentUser}
      />
      <WhatsAppCatalogueModal
        open={activeModal === "catalogue"}
        onClose={() => setActiveModal(null)}
        currentUser={currentUser}
      />
      <WhatsAppAdvertiseModal
        open={activeModal === "advertise"}
        onClose={() => setActiveModal(null)}
        currentUser={currentUser}
      />
      <WhatsAppListsModal
        open={activeModal === "lists"}
        onClose={() => setActiveModal(null)}
        currentUser={currentUser}
      />
      <WhatsAppGreetingModal
        open={activeModal === "greeting"}
        onClose={() => setActiveModal(null)}
        currentUser={currentUser}
      />
      <WhatsAppAwayModal
        open={activeModal === "away"}
        onClose={() => setActiveModal(null)}
        currentUser={currentUser}
      />
      <WhatsAppQuickRepliesModal
        open={activeModal === "quick_replies"}
        onClose={() => setActiveModal(null)}
        currentUser={currentUser}
      />
    </div>
  );
}

export default Tools;
