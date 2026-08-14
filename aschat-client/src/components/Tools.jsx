import "./Tools.css";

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

const tools = [
  {
    label: "RBT Verified",
    description: "Review trust status, verification health, and workspace checks in one place.",
    category: "Trust",
    note: "Identity and compliance",
    tone: "violet",
    Icon: VerifiedIcon,
  },
  {
    label: "AI Agent",
    description: "Configure assistant behavior, prompts, and automation controls for your team.",
    category: "Automation",
    note: "Smart workspace support",
    tone: "blue",
    Icon: AgentIcon,
  },
  {
    label: "Catalogue",
    description: "Manage products, service listings, and structured inventory without leaving the workspace.",
    category: "Commerce",
    note: "Offers and inventory",
    tone: "amber",
    Icon: CatalogueIcon,
  },
  {
    label: "Advertise",
    description: "Launch and monitor campaigns with faster access to promotion-focused workspace actions.",
    category: "Growth",
    note: "Campaign operations",
    tone: "rose",
    Icon: AdvertiseIcon,
  },
  {
    label: "Payments",
    description: "Track billing options, transactions, and collection workflows with a cleaner overview.",
    category: "Finance",
    note: "Billing and history",
    tone: "emerald",
    Icon: PaymentsIcon,
  },
  {
    label: "Lists",
    description: "Keep saved collections and reusable workspace groups organized for quick follow-up.",
    category: "Organization",
    note: "Saved segments",
    tone: "slate",
    Icon: ListsIcon,
  },
  {
    label: "Greeting Messages",
    description: "Prepare welcome flows so every new chat starts with the right tone and context.",
    category: "Automation",
    note: "First-response setup",
    tone: "violet",
    Icon: GreetingIcon,
  },
  {
    label: "Away Messages",
    description: "Control auto-replies for offline periods and keep response expectations clear.",
    category: "Automation",
    note: "Availability handling",
    tone: "blue",
    Icon: AwayIcon,
  },
  {
    label: "Quick Replies",
    description: "Save repeatable answers for support, sales, and operations to respond faster.",
    category: "Automation",
    note: "Reusable response library",
    tone: "amber",
    Icon: QuickReplyIcon,
  },
];

const overview = [
  {
    label: "Available tools",
    value: String(tools.length).padStart(2, "0"),
  },
  {
    label: "Automation modules",
    value: String(
      tools.filter((tool) => tool.category === "Automation").length
    ).padStart(2, "0"),
  },
  {
    label: "Workspace areas",
    value: String(new Set(tools.map((tool) => tool.category)).size).padStart(
      2,
      "0"
    ),
  },
];

function Tools() {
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
              <span>Responsive layout</span>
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
              <h2>Everything stays readable at every size</h2>
            </div>
            <p>
              Each module now fills the dashboard area properly, adapts to the
              active theme, and wraps into a flexible grid on smaller screens.
            </p>
          </div>

          <div className="tools-grid">
            {tools.map(({ Icon, label, description, category, note, tone }) => (
              <article key={label} className={`tools-card tools-card--${tone}`}>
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
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Tools;
