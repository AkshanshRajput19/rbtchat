import React, { useState, useMemo } from "react";
import "./EventsWorkshops.css";
import { useToast } from "../context/ToastContext";

const EVENTS_DATA = [
  {
    id: "evt-ai-mastery",
    title: "Building Autonomous AI Workflows for Enterprise Messaging",
    type: "Masterclass",
    date: "Aug 28, 2026",
    time: "6:00 PM - 7:30 PM IST",
    status: "Upcoming",
    host: "Dr. Elena Vance & AI Core Team",
    attendees: 342,
    capacity: 500,
    category: "AI & Automation",
    badgeColor: "#a855f7",
    description:
      "Learn how to integrate LLM agentic tool calls, auto-routing algorithms, and intelligent prompt cascading directly into your RBTChat workflows.",
    keyTakeaways: [
      "Zero-latency response streaming architectures",
      "Connecting custom REST webhooks to AI triggers",
      "Fine-tuning system prompts for customer success bots",
    ],
    agenda: [
      { time: "6:00 PM", topic: "Welcome & AI Infrastructure Breakdown" },
      { time: "6:30 PM", topic: "Live Coding: Building Custom Autonomous Agent" },
      { time: "7:15 PM", topic: "Interactive Q&A & Community Code Review" },
    ],
  },
  {
    id: "evt-e2e-security",
    title: "Zero-Trust Cryptography & Enterprise Privacy Workshop",
    type: "Hands-on Lab",
    date: "Sep 02, 2026",
    time: "4:00 PM - 5:30 PM IST",
    status: "Upcoming",
    host: "Marcus Sterling (Chief Security Architect)",
    attendees: 218,
    capacity: 300,
    category: "Security & Privacy",
    badgeColor: "#10b981",
    description:
      "Deep dive into elliptic curve key agreements, forward secrecy, client-side encryption key management, and zero-knowledge audits.",
    keyTakeaways: [
      "Auditing key fingerprint verification flows",
      "Configuring multi-device end-to-end sync securely",
      "Automating compliance logging without decrypting message payloads",
    ],
    agenda: [
      { time: "4:00 PM", topic: "Threat Model & Zero-Trust Principles" },
      { time: "4:40 PM", topic: "Hands-on Key Rotation & Verification" },
      { time: "5:15 PM", topic: "Security Auditing Checklist" },
    ],
  },
  {
    id: "evt-pwa-scale",
    title: "Scaling Offline-First PWAs to 100,000+ Concurrent Users",
    type: "Tech Talk",
    date: "Sep 07, 2026",
    time: "7:00 PM - 8:15 PM IST",
    status: "Upcoming",
    host: "Aarav Sharma (Principal Systems Engineer)",
    attendees: 489,
    capacity: 600,
    category: "Architecture",
    badgeColor: "#ec4899",
    description:
      "Techniques for Service Worker cache management, IndexedDB local persistence, background WebSocket syncing, and low-latency message queueing.",
    keyTakeaways: [
      "Optimizing Workbox precache strategies",
      "Handling intermittent network dropouts seamlessly",
      "Benchmarking SQLite WASM vs IndexedDB performance",
    ],
    agenda: [
      { time: "7:00 PM", topic: "PWA Architecture: From Tab to Native App" },
      { time: "7:35 PM", topic: "Live Load Testing & WebSocket Stress Demo" },
      { time: "8:00 PM", topic: "Architectural Q&A" },
    ],
  },
  {
    id: "evt-product-roadmap",
    title: "RBTChat Q4 Roadmap: Multi-Region Clusters & Voice AI",
    type: "Keynote",
    date: "Sep 12, 2026",
    time: "5:00 PM - 6:00 PM IST",
    status: "Upcoming",
    host: "Product & Engineering Leadership",
    attendees: 612,
    capacity: 1000,
    category: "Product",
    badgeColor: "#f59e0b",
    description:
      "Exclusive sneak peek at upcoming features: real-time voice translation, custom webhook builders, multi-tenant sub-organizations, and stage live streams.",
    keyTakeaways: [
      "First look at real-time multilingual voice translation",
      "Global low-latency cluster rollouts across 12 edge regions",
      "Community voting on priority developer tools",
    ],
    agenda: [
      { time: "5:00 PM", topic: "Vision & Year in Review" },
      { time: "5:25 PM", topic: "Live Feature Demos & Sneak Peeks" },
      { time: "5:45 PM", topic: "Community Open Floor" },
    ],
  },
  {
    id: "evt-business-growth",
    title: "Customer Retention & Conversational Funnels Masterclass",
    type: "Workshop",
    date: "Sep 16, 2026",
    time: "6:30 PM - 8:00 PM IST",
    status: "Upcoming",
    host: "Sarah Lin (VP of Growth)",
    attendees: 195,
    capacity: 350,
    category: "Business & Growth",
    badgeColor: "#6366f1",
    description:
      "How top SaaS and eCommerce businesses use RBTChat broadcast channels and interactive direct messages to boost conversion rates by 3.4x.",
    keyTakeaways: [
      "Designing high-engagement broadcast newsletters",
      "Automated lead qualification in chat without feeling spammy",
      "Tracking full-funnel customer lifetime value",
    ],
    agenda: [
      { time: "6:30 PM", topic: "Data Analysis: Why Chat Outperforms Email" },
      { time: "7:00 PM", topic: "Campaign Blueprint Case Studies" },
      { time: "7:40 PM", topic: "Template Download & Strategy Review" },
    ],
  },
];

const CATEGORIES = ["All", "AI & Automation", "Security & Privacy", "Architecture", "Product", "Business & Growth"];

const REGISTERED_EVENTS_KEY = "rbtchat_registered_events";

export default function EventsWorkshops({ currentUser, onNavigate }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEventModal, setSelectedEventModal] = useState(null);
  const [registeredEvents, setRegisteredEvents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(REGISTERED_EVENTS_KEY)) || [];
    } catch {
      return [];
    }
  });

  const toast = useToast();

  const handleRegister = (event, e) => {
    e?.stopPropagation();
    const isRegistered = registeredEvents.includes(event.id);

    if (isRegistered) {
      const next = registeredEvents.filter((id) => id !== event.id);
      setRegisteredEvents(next);
      localStorage.setItem(REGISTERED_EVENTS_KEY, JSON.stringify(next));
      toast.info(`You have cancelled registration for "${event.title}".`, "Registration Updated");
    } else {
      const next = [...registeredEvents, event.id];
      setRegisteredEvents(next);
      localStorage.setItem(REGISTERED_EVENTS_KEY, JSON.stringify(next));
      toast.success(
        `You're registered for "${event.title}"! Calendar invite and access pass saved.`,
        "Registered Successfully"
      );
    }
  };

  const filteredEvents = useMemo(() => {
    return EVENTS_DATA.filter((evt) => {
      const matchesCat = selectedCategory === "All" || evt.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.host.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const featuredEvent = EVENTS_DATA[0];

  return (
    <div className="events-page">
      {/* ── Hero Banner ─────────────────────────────────────── */}
      <section className="events-hero">
        <div className="events-hero-content">
          <div className="events-pill-badge">
            <span>📅 LIVE WEBINARS &amp; WORKSHOPS</span>
          </div>

          <h1 className="events-hero-title">Events &amp; Workshops</h1>
          <p className="events-hero-desc">
            Connect with system architects, AI researchers, and communication leaders. Join interactive live labs, technical deep dives, and product roadmaps.
          </p>

          <div className="events-search-wrap">
            <svg
              className="events-search-icon"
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
              className="events-search-input"
              placeholder="Search by topic, speaker, or technology..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="events-search-clear"
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="events-stats-card">
          <div className="events-stat-box">
            <span className="events-stat-val">5+</span>
            <span className="events-stat-label">Upcoming Workshops</span>
          </div>
          <div className="events-stat-divider" />
          <div className="events-stat-box">
            <span className="events-stat-val">1,800+</span>
            <span className="events-stat-label">Community RSVPs</span>
          </div>
          <div className="events-stat-divider" />
          <div className="events-stat-box">
            <span className="events-stat-val">{registeredEvents.length}</span>
            <span className="events-stat-label">Your Active Passes</span>
          </div>
        </div>
      </section>

      {/* ── Featured Event Spotlight ────────────────────────── */}
      {!searchQuery && selectedCategory === "All" && featuredEvent && (
        <section
          className="events-spotlight"
          onClick={() => setSelectedEventModal(featuredEvent)}
        >
          <div className="events-spotlight-tag">
            <span>🔥 NEXT UPCOMING WORKSHOP</span>
            <span className="events-spotlight-date">{featuredEvent.date}</span>
          </div>

          <h2 className="events-spotlight-title">{featuredEvent.title}</h2>
          <p className="events-spotlight-desc">{featuredEvent.description}</p>

          <div className="events-spotlight-footer">
            <div className="events-host-chip">
              <div className="events-host-avatar">EV</div>
              <div>
                <strong>{featuredEvent.host}</strong>
                <span>{featuredEvent.time}</span>
              </div>
            </div>

            <div className="events-spotlight-actions">
              <span className="events-spots-left">
                {featuredEvent.capacity - featuredEvent.attendees} spots remaining
              </span>
              <button
                type="button"
                className={`events-register-btn ${registeredEvents.includes(featuredEvent.id) ? "registered" : ""}`}
                onClick={(e) => handleRegister(featuredEvent, e)}
              >
                {registeredEvents.includes(featuredEvent.id) ? "✓ Pass Active (Registered)" : "Reserve Free Pass"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── Category Filters ────────────────────────────────── */}
      <section className="events-categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`events-cat-btn ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </section>

      {/* ── Events Grid ─────────────────────────────────────── */}
      <section className="events-grid-section">
        <div className="events-grid-header">
          <h3>
            Scheduled Events &amp; Labs
            <span className="events-count">({filteredEvents.length})</span>
          </h3>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="events-empty">
            <div className="events-empty-icon">📅</div>
            <h4>No events found</h4>
            <p>Try searching for a different keyword or select another category.</p>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((evt) => {
              const isRegistered = registeredEvents.includes(evt.id);

              return (
                <div
                  key={evt.id}
                  className={`event-card ${isRegistered ? "is-registered" : ""}`}
                  onClick={() => setSelectedEventModal(evt)}
                >
                  <div className="event-card-header">
                    <span className="event-type-badge">{evt.type}</span>
                    <span className="event-cat-badge">{evt.category}</span>
                  </div>

                  <h4 className="event-card-title">{evt.title}</h4>
                  <p className="event-card-desc">{evt.description}</p>

                  <div className="event-card-time-row">
                    <div className="event-time-item">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span>{evt.date}</span>
                    </div>
                    <div className="event-time-item">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{evt.time}</span>
                    </div>
                  </div>

                  <div className="event-card-footer">
                    <div className="event-attendees">
                      <span className="event-attendees-num">👥 {evt.attendees} Attending</span>
                    </div>

                    <button
                      type="button"
                      className={`event-action-btn ${isRegistered ? "registered" : ""}`}
                      onClick={(e) => handleRegister(evt, e)}
                    >
                      {isRegistered ? "✓ Pass Active" : "Register"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Event Details Modal ─────────────────────────────── */}
      {selectedEventModal && (
        <div className="events-modal-backdrop" onClick={() => setSelectedEventModal(null)}>
          <div
            className="events-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="events-modal-header">
              <div className="events-modal-badges">
                <span className="event-type-badge">{selectedEventModal.type}</span>
                <span className="event-cat-badge">{selectedEventModal.category}</span>
              </div>
              <button
                type="button"
                className="events-modal-close"
                onClick={() => setSelectedEventModal(null)}
              >
                ✕
              </button>
            </div>

            <div className="events-modal-body">
              <h2 className="events-modal-title">{selectedEventModal.title}</h2>
              <p className="events-modal-desc">{selectedEventModal.description}</p>

              <div className="events-modal-schedule">
                <div className="events-schedule-chip">
                  <span>📅 Date</span>
                  <strong>{selectedEventModal.date}</strong>
                </div>
                <div className="events-schedule-chip">
                  <span>⏰ Time</span>
                  <strong>{selectedEventModal.time}</strong>
                </div>
                <div className="events-schedule-chip">
                  <span>🎙️ Speaker</span>
                  <strong>{selectedEventModal.host}</strong>
                </div>
              </div>

              {selectedEventModal.keyTakeaways && (
                <div className="events-takeaways">
                  <h4>🎯 What You Will Learn</h4>
                  <ul>
                    {selectedEventModal.keyTakeaways.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedEventModal.agenda && (
                <div className="events-agenda">
                  <h4>📋 Workshop Agenda</h4>
                  <div className="events-agenda-list">
                    {selectedEventModal.agenda.map((ag, i) => (
                      <div key={i} className="events-agenda-item">
                        <span className="events-agenda-time">{ag.time}</span>
                        <span className="events-agenda-topic">{ag.topic}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="events-modal-footer">
              <button
                type="button"
                className={`events-modal-rsvp-btn ${registeredEvents.includes(selectedEventModal.id) ? "registered" : ""}`}
                onClick={(e) => handleRegister(selectedEventModal, e)}
              >
                {registeredEvents.includes(selectedEventModal.id)
                  ? "✓ Cancel Registration"
                  : "🎟️ Reserve Your Free Access Pass"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
