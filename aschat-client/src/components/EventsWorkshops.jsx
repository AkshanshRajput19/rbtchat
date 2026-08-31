import React, { useState, useMemo, useEffect } from "react";
import "./EventsWorkshops.css";
import { useToast } from "../context/ToastContext";

const DEFAULT_EVENTS_DATA = [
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
    meetingLink: "https://meet.google.com/rbt-ai-masterclass",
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
    meetingLink: "https://meet.google.com/rbt-sec-workshop",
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
    meetingLink: "https://meet.google.com/rbt-pwa-scale",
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
    meetingLink: "https://meet.google.com/rbt-roadmap-keynote",
    description:
      "Exclusive sneak peek at upcoming features: real-time voice translation, custom webhook builders, multi-tenant sub-organizations, and stage live streams.",
    keyTakeaways: [
      "First look at real-time multilingual voice translation",
      "Global low-latency cluster rollouts across 12 edge regions",
      "Community voting on priority developer tools",
    ],
    agenda: [
      { time: "5:00 PM", topic: "Executive Welcome & Vision" },
      { time: "5:20 PM", topic: "Feature Reveals & Live Product Demos" },
      { time: "5:45 PM", topic: "Community Questions & Live Polling" },
    ],
  },
];

const EVENT_TYPES = ["All", "Masterclass", "Hands-on Lab", "Tech Talk", "Keynote", "Workshop", "Live Webinar"];
const EVENT_CATEGORIES = ["All", "AI & Automation", "Security & Privacy", "Architecture", "Product", "Fintech & Crypto"];

const BADGE_COLORS = [
  { name: "Purple", value: "#a855f7" },
  { name: "Pink", value: "#ec4899" },
  { name: "Emerald", value: "#10b981" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Cyan", value: "#06b6d4" },
  { name: "Blue", value: "#3b82f6" },
];

const STORAGE_KEY_EVENTS = "rbtchat_events_workshops";
const STORAGE_KEY_RSVP = "rbtchat_registered_events";

export default function EventsWorkshops() {
  const { showToast, confirm } = useToast();

  // Persistent Events Data
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EVENTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Failed loading events:", e);
    }
    return DEFAULT_EVENTS_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));
    } catch (e) {
      console.warn("Failed saving events:", e);
    }
  }, [events]);

  // Registered RSVPs
  const [registeredIds, setRegisteredIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RSVP);
      if (saved) return new Set(JSON.parse(saved));
    } catch (e) {
      console.warn("Failed loading RSVP:", e);
    }
    return new Set();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RSVP, JSON.stringify(Array.from(registeredIds)));
    } catch (e) {
      console.warn("Failed saving RSVP:", e);
    }
  }, [registeredIds]);

  const [selectedType, setSelectedType] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewTab, setViewTab] = useState("all"); // "all" | "registered"
  const [selectedEvent, setSelectedEvent] = useState(null);

  // CRUD Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    type: "Masterclass",
    category: "AI & Automation",
    date: "",
    time: "",
    host: "",
    capacity: 500,
    badgeColor: "#a855f7",
    meetingLink: "",
    description: "",
    keyTakeaways: "",
    agendaRaw: "",
  });

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormData({
      title: "",
      type: "Masterclass",
      category: "AI & Automation",
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      time: "6:00 PM - 7:30 PM IST",
      host: "RBTChat Specialist",
      capacity: 500,
      badgeColor: "#a855f7",
      meetingLink: "https://meet.google.com/rbt-live-session",
      description: "",
      keyTakeaways: "Key concepts\nLive demo walkthrough\nInteractive Q&A",
      agendaRaw: "6:00 PM | Introduction\n6:30 PM | Live Workshop\n7:15 PM | Q&A",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (event, e) => {
    e.stopPropagation();
    setEditingEvent(event);
    setFormData({
      title: event.title || "",
      type: event.type || "Masterclass",
      category: event.category || "AI & Automation",
      date: event.date || "",
      time: event.time || "",
      host: event.host || "",
      capacity: event.capacity || 500,
      badgeColor: event.badgeColor || "#a855f7",
      meetingLink: event.meetingLink || "",
      description: event.description || "",
      keyTakeaways: Array.isArray(event.keyTakeaways) ? event.keyTakeaways.join("\n") : "",
      agendaRaw: Array.isArray(event.agenda)
        ? event.agenda.map((a) => `${a.time} | ${a.topic}`).join("\n")
        : "",
    });
    setIsModalOpen(true);
  };

  const handleDeleteEvent = async (eventId, e) => {
    e.stopPropagation();
    const confirmed = await confirm({
      title: "Delete Event / Workshop?",
      message: "Are you sure you want to remove this event from the calendar?",
      confirmLabel: "Delete Event",
      danger: true,
    });

    if (confirmed) {
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      if (selectedEvent?.id === eventId) setSelectedEvent(null);
      showToast?.("Event deleted successfully.", "success");
    }
  };

  const handleSaveEvent = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast?.("Please enter an event title.", "warning");
      return;
    }

    const takeawaysArray = formData.keyTakeaways
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);

    const agendaArray = formData.agendaRaw
      .split("\n")
      .map((line) => {
        const parts = line.split("|");
        return {
          time: parts[0]?.trim() || "TBA",
          topic: parts[1]?.trim() || line.trim(),
        };
      })
      .filter((a) => a.topic);

    if (editingEvent) {
      // Update existing
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === editingEvent.id
            ? {
                ...ev,
                title: formData.title,
                type: formData.type,
                category: formData.category,
                date: formData.date,
                time: formData.time,
                host: formData.host,
                capacity: Number(formData.capacity) || 500,
                badgeColor: formData.badgeColor,
                meetingLink: formData.meetingLink,
                description: formData.description,
                keyTakeaways: takeawaysArray.length > 0 ? takeawaysArray : ["Workshop Insights"],
                agenda: agendaArray.length > 0 ? agendaArray : [{ time: "6:00 PM", topic: "Event Session" }],
              }
            : ev
        )
      );
      showToast?.("Event updated successfully!", "success");
    } else {
      // Create new
      const newEvent = {
        id: `evt-${Date.now()}`,
        title: formData.title,
        type: formData.type,
        category: formData.category,
        date: formData.date || "Upcoming",
        time: formData.time || "6:00 PM IST",
        status: "Upcoming",
        host: formData.host || "RBTChat Specialist",
        attendees: 1,
        capacity: Number(formData.capacity) || 500,
        badgeColor: formData.badgeColor,
        meetingLink: formData.meetingLink || "https://meet.google.com/rbt-live-session",
        description: formData.description || "Live interactive session on RBTChat.",
        keyTakeaways: takeawaysArray.length > 0 ? takeawaysArray : ["Key Takeaways & Best Practices"],
        agenda: agendaArray.length > 0 ? agendaArray : [{ time: "6:00 PM", topic: "Introduction & Presentation" }],
      };

      setEvents((prev) => [newEvent, ...prev]);
      showToast?.("New event created successfully!", "success");
    }

    setIsModalOpen(false);
  };

  // Toggle RSVP
  const toggleRSVP = (eventId, e) => {
    e?.stopPropagation();
    const isReg = registeredIds.has(eventId);
    const nextSet = new Set(registeredIds);

    if (isReg) {
      nextSet.delete(eventId);
      setEvents((prev) =>
        prev.map((ev) => (ev.id === eventId ? { ...ev, attendees: Math.max(0, ev.attendees - 1) } : ev))
      );
      showToast?.("Registration cancelled.", "info");
    } else {
      nextSet.add(eventId);
      setEvents((prev) =>
        prev.map((ev) => (ev.id === eventId ? { ...ev, attendees: ev.attendees + 1 } : ev))
      );
      showToast?.("🎉 Successfully registered for this event! A calendar reminder was added.", "success");
    }

    setRegisteredIds(nextSet);
  };

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchType = selectedType === "All" || ev.type === selectedType;
      const matchCategory = selectedCategory === "All" || ev.category === selectedCategory;
      const matchTab = viewTab === "all" || (viewTab === "registered" && registeredIds.has(ev.id));
      const matchSearch =
        !searchQuery.trim() ||
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.host.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchType && matchCategory && matchTab && matchSearch;
    });
  }, [events, selectedType, selectedCategory, viewTab, registeredIds, searchQuery]);

  return (
    <div className="events-page">
      {/* ── Hero Section ────────────────────────────────────────────── */}
      <section className="events-hero">
        <div className="events-hero-content">
          <div className="events-badge-pill">
            <span>📅</span>
            <span>Live Interactive Sessions</span>
          </div>
          <h1>Events, Workshops &amp; Masterclasses</h1>
          <p>
            Join live hands-on developer labs, product keynotes, and architectural
            deep-dives hosted by industry engineers and AI specialists.
          </p>
        </div>

        <div className="events-hero-actions">
          <button
            type="button"
            className="events-create-btn"
            onClick={openCreateModal}
          >
            <span>+ Create Event / Workshop</span>
          </button>
        </div>
      </section>

      {/* ── View Tabs & Filters ─────────────────────────────────────── */}
      <section className="events-controls">
        <div className="events-view-tabs">
          <button
            type="button"
            className={`events-view-tab ${viewTab === "all" ? "active" : ""}`}
            onClick={() => setViewTab("all")}
          >
            🌟 All Events ({events.length})
          </button>
          <button
            type="button"
            className={`events-view-tab ${viewTab === "registered" ? "active" : ""}`}
            onClick={() => setViewTab("registered")}
          >
            🎟️ My Registered Events ({registeredIds.size})
          </button>
        </div>

        <div className="events-search-bar">
          <span className="events-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search events by title, speaker, or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="events-clear-search"
              onClick={() => setSearchQuery("")}
            >
              ✕
            </button>
          )}
        </div>

        <div className="events-filters-row">
          <div className="events-type-pills">
            {EVENT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={`events-filter-pill ${selectedType === type ? "active" : ""}`}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="events-category-selector">
            <label>Category:</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* ── Events Grid ─────────────────────────────────────────────── */}
      <section className="events-grid-section">
        {filteredEvents.length === 0 ? (
          <div className="events-empty-state">
            <div className="empty-icon">📅</div>
            <h3>No Events Found</h3>
            <p>
              {viewTab === "registered"
                ? "You haven't registered for any events yet. Check out upcoming sessions and reserve your seat!"
                : "Try adjusting your search query, event type, or category filter."}
            </p>
            <button
              type="button"
              className="events-reset-btn"
              onClick={() => {
                setSelectedType("All");
                setSelectedCategory("All");
                setViewTab("all");
                setSearchQuery("");
              }}
            >
              Show All Events
            </button>
          </div>
        ) : (
          <div className="events-cards-grid">
            {filteredEvents.map((ev) => {
              const isRegistered = registeredIds.has(ev.id);
              const seatsLeft = Math.max(0, ev.capacity - ev.attendees);

              return (
                <article
                  key={ev.id}
                  className={`event-card ${isRegistered ? "registered" : ""}`}
                  onClick={() => setSelectedEvent(ev)}
                >
                  <div className="event-card-header">
                    <span
                      className="event-type-badge"
                      style={{ backgroundColor: `${ev.badgeColor}22`, color: ev.badgeColor, borderColor: `${ev.badgeColor}55` }}
                    >
                      {ev.type}
                    </span>

                    <div className="event-crud-actions">
                      <button
                        type="button"
                        className="event-action-btn edit-btn"
                        onClick={(e) => openEditModal(ev, e)}
                        title="Edit Event"
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        className="event-action-btn delete-btn"
                        onClick={(e) => handleDeleteEvent(ev.id, e)}
                        title="Delete Event"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <h3 className="event-card-title">{ev.title}</h3>
                  <p className="event-card-desc">{ev.description}</p>

                  <div className="event-card-meta">
                    <div className="meta-item">
                      <span className="meta-icon">📅</span>
                      <strong>{ev.date}</strong>
                    </div>
                    <div className="meta-item">
                      <span className="meta-icon">⏰</span>
                      <span>{ev.time}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-icon">🎙️</span>
                      <span>{ev.host}</span>
                    </div>
                  </div>

                  <div className="event-card-footer">
                    <div className="attendee-counter">
                      <span className="attendee-dot" />
                      <span>
                        <strong>{ev.attendees}</strong> / {ev.capacity} registered
                      </span>
                    </div>

                    <button
                      type="button"
                      className={`event-rsvp-btn ${isRegistered ? "is-registered" : ""}`}
                      onClick={(e) => toggleRSVP(ev.id, e)}
                    >
                      {isRegistered ? "✓ Registered" : "RSVP Now →"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Event Details Modal ─────────────────────────────────────── */}
      {selectedEvent && (
        <div
          className="events-modal-backdrop"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="events-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="details-modal-header">
              <div>
                <span
                  className="event-type-badge"
                  style={{ backgroundColor: `${selectedEvent.badgeColor}22`, color: selectedEvent.badgeColor }}
                >
                  {selectedEvent.type} • {selectedEvent.category}
                </span>
                <h2>{selectedEvent.title}</h2>
              </div>
              <button
                type="button"
                className="details-close-btn"
                onClick={() => setSelectedEvent(null)}
              >
                ✕
              </button>
            </div>

            <div className="details-modal-body">
              <div className="details-meta-bar">
                <div>📅 <strong>Date:</strong> {selectedEvent.date}</div>
                <div>⏰ <strong>Time:</strong> {selectedEvent.time}</div>
                <div>🎙️ <strong>Speaker:</strong> {selectedEvent.host}</div>
                <div>👥 <strong>Seats:</strong> {selectedEvent.attendees}/{selectedEvent.capacity}</div>
              </div>

              <div className="details-section">
                <h3>About This Session</h3>
                <p>{selectedEvent.description}</p>
              </div>

              {selectedEvent.keyTakeaways && selectedEvent.keyTakeaways.length > 0 && (
                <div className="details-section">
                  <h3>🎯 Key Takeaways</h3>
                  <ul className="details-takeaways-list">
                    {selectedEvent.keyTakeaways.map((item, idx) => (
                      <li key={idx}>✓ {item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedEvent.agenda && selectedEvent.agenda.length > 0 && (
                <div className="details-section">
                  <h3>⏱️ Session Agenda</h3>
                  <div className="details-agenda-list">
                    {selectedEvent.agenda.map((ag, idx) => (
                      <div key={idx} className="agenda-row">
                        <span className="agenda-time">{ag.time}</span>
                        <span className="agenda-topic">{ag.topic}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedEvent.meetingLink && (
                <div className="details-meeting-box">
                  <strong>🔗 Access Link:</strong>
                  <a
                    href={selectedEvent.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {selectedEvent.meetingLink}
                  </a>
                </div>
              )}
            </div>

            <div className="details-modal-footer">
              <button
                type="button"
                className="details-close-flat-btn"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>
              <button
                type="button"
                className={`details-rsvp-btn ${registeredIds.has(selectedEvent.id) ? "is-registered" : ""}`}
                onClick={(e) => toggleRSVP(selectedEvent.id, e)}
              >
                {registeredIds.has(selectedEvent.id) ? "✓ Cancel Registration" : "🎟️ Confirm RSVP & Seat"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Create / Edit Event Modal ──────────────────────────────── */}
      {isModalOpen && (
        <div
          className="events-modal-backdrop"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="events-crud-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="details-modal-header">
              <h2>{editingEvent ? "Edit Event / Workshop" : "Create New Event / Workshop"}</h2>
              <button
                type="button"
                className="details-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form className="events-crud-form" onSubmit={handleSaveEvent}>
              <div className="form-group">
                <label>Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Deep Learning with RBTChat Bots"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Session Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    {EVENT_TYPES.filter((t) => t !== "All").map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {EVENT_CATEGORIES.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="text"
                    placeholder="e.g., Sep 15, 2026"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Time &amp; Timezone</label>
                  <input
                    type="text"
                    placeholder="e.g., 6:00 PM - 7:30 PM IST"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Host / Speaker Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Dr. Elena Vance & AI Team"
                    value={formData.host}
                    onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Max Seat Capacity</label>
                  <input
                    type="number"
                    min="10"
                    max="10000"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Meeting / Join Link</label>
                <input
                  type="url"
                  placeholder="e.g., https://meet.google.com/xyz-abcd-efg"
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  placeholder="Overview of the workshop, syllabus, and target audience..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Key Takeaways (One per line)</label>
                <textarea
                  rows="3"
                  placeholder="Zero-latency streaming\nCustom webhooks\nBot prompt engineering"
                  value={formData.keyTakeaways}
                  onChange={(e) => setFormData({ ...formData, keyTakeaways: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Agenda (Format: Time | Topic)</label>
                <textarea
                  rows="3"
                  placeholder="6:00 PM | Welcome\n6:30 PM | Live Demo\n7:15 PM | Q&A"
                  value={formData.agendaRaw}
                  onChange={(e) => setFormData({ ...formData, agendaRaw: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Theme Badge Color</label>
                <div className="badge-color-picker">
                  {BADGE_COLORS.map((b) => (
                    <button
                      key={b.name}
                      type="button"
                      className={`color-btn ${formData.badgeColor === b.value ? "selected" : ""}`}
                      style={{ background: b.value }}
                      onClick={() => setFormData({ ...formData, badgeColor: b.value })}
                      title={b.name}
                    />
                  ))}
                </div>
              </div>

              <div className="form-actions-row">
                <button
                  type="button"
                  className="form-cancel-btn"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="form-submit-btn">
                  {editingEvent ? "💾 Save Event" : "🚀 Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
