import React, { useState, useMemo } from "react";
import "./IndustryNews.css";
import { useToast } from "../context/ToastContext";

const NEWS_ARTICLES = [
  {
    id: "news-ai-agents-2026",
    title: "Autonomous Agentic AI Emerges as the New Standard for Enterprise Customer Operations",
    category: "Artificial Intelligence",
    source: "TechPulse Global",
    author: "Liam Chen",
    readTime: "4 min read",
    date: "Aug 24, 2026",
    featured: true,
    summary:
      "Enterprise communication platforms are adopting autonomous agentic loops that resolve complex customer tickets in milliseconds without requiring static decision trees.",
    content: `Recent breakthroughs in multi-agent orchestration have dramatically shifted the customer communication paradigm. Rather than relying on rigid chatbot scripts, modern messaging engines utilize dynamic tool-calling and self-correcting agent chains.

Key Industry Developments:
• 78% reduction in mean time to resolve (MTTR) for multi-tiered support tickets.
• Zero-shot routing accuracy exceeding 94% across multilingual customer requests.
• Autonomous safety guardrails that detect hallucination risk before message dispatch.

"We are witnessing the transition from assistive bots to truly autonomous workflow collaborators," explains lead AI researcher Dr. Aris Thorne. Communication platforms like RBTChat are leading this shift by combining real-time WebSockets with local edge inference models.`,
    tags: ["Autonomous Agents", "LLM", "CustomerOps", "Enterprise"],
    badgeColor: "#ec4899",
  },
  {
    id: "news-rcs-apple-gsma",
    title: "Global RCS Messaging Adoption Hits Record 1.8 Billion Active Monthly Users",
    category: "Telecom & Messaging",
    source: "Mobile World News",
    author: "Amina Al-Mansoor",
    readTime: "3 min read",
    date: "Aug 23, 2026",
    summary:
      "Following universal interoperability mandates across iOS and Android, RCS business messaging surges with 300% growth in interactive rich media campaigns.",
    content: `Rich Communication Services (RCS) has officially become the universal baseline for mobile messaging worldwide. The latest GSMA report confirms that over 1.8 billion active users now exchange RCS payloads monthly.

Highlights:
• High-resolution media, interactive carousels, and verified sender badges now function seamlessly across all modern smartphone operating systems.
• Enterprise click-through rates on verified business channels have outpaced traditional SMS by more than 400%.
• End-to-end cryptographic standards for group RCS chats continue to roll out across major carrier networks.`,
    tags: ["RCS", "Telecom", "Mobile Messaging", "GSMA"],
    badgeColor: "#a855f7",
  },
  {
    id: "news-post-quantum-crypto",
    title: "Post-Quantum Cryptography Mandates Accelerated for Real-Time Chat Protocols",
    category: "Cybersecurity & Privacy",
    source: "Cyber Defense Review",
    author: "Dmitri Volkov",
    readTime: "5 min read",
    date: "Aug 22, 2026",
    summary:
      "New international regulatory guidelines require enterprise messaging platforms to adopt hybrid post-quantum key encapsulation mechanisms to prevent 'Harvest Now, Decrypt Later' attacks.",
    content: `National cybersecurity agencies have released unified guidance urging messaging providers to implement lattice-based cryptography standards.

Why Post-Quantum Matters Today:
• Adversaries are currently capturing encrypted network streams with the intention of decrypting them once fault-tolerant quantum computers arrive ('Harvest Now, Decrypt Later').
• Hybrid protocols (combining classical X25519 with Kyber/ML-KEM algorithms) provide immediate dual-layer protection.
• RBTChat's zero-knowledge security framework is already engineered to support seamless key exchange algorithm upgrades without user disruption.`,
    tags: ["Post-Quantum", "Cryptography", "Zero-Trust", "Security"],
    badgeColor: "#10b981",
  },
  {
    id: "news-pwa-desktop-boom",
    title: "Progressive Web Apps Capture 42% of Desktop Enterprise Collaboration Market",
    category: "SaaS & Cloud",
    source: "Cloud Architecture Weekly",
    author: "Rachel Green",
    readTime: "3 min read",
    date: "Aug 21, 2026",
    summary:
      "Heavy electron wrappers are being rapidly phased out as advanced PWA capabilities (File System Access, WebAssembly, and local SQLite) deliver native performance with fraction of the memory footprint.",
    content: `Enterprise IT departments are moving away from bloated desktop binaries in favor of Progressive Web Applications.

Performance Advantages:
• 80% reduction in memory overhead compared to traditional desktop wrappers.
• Instant zero-install updates delivered directly through Service Workers.
• Seamless multi-platform parity across Windows, macOS, Linux, Android, and iOS from a single unified codebase.`,
    tags: ["PWA", "WebAssembly", "Enterprise SaaS", "Performance"],
    badgeColor: "#f59e0b",
  },
  {
    id: "news-multilingual-voice-ai",
    title: "Real-Time Neural Voice Translation Achieves Sub-200ms Latency in Live Calls",
    category: "Artificial Intelligence",
    source: "NextGen AI Journal",
    author: "Kenji Sato",
    readTime: "4 min read",
    date: "Aug 20, 2026",
    summary:
      "Streaming neural speech-to-speech models enable seamless cross-lingual meetings with cloned vocal timbre and natural conversational pacing.",
    content: `A collaborative research group has achieved a landmark sub-200 millisecond voice translation pipeline. During live video conferences, participants can speak in their native language while counterparts receive real-time audio translated into their choice of 45+ languages.

Key Milestones:
• Preservation of speaker voice timbre and emotional inflection.
• Zero acoustic feedback lag during collaborative meetings.
• Local on-device edge processing for confidential enterprise conversations.`,
    tags: ["Voice AI", "Translation", "WebRTC", "Neural Audio"],
    badgeColor: "#6366f1",
  },
  {
    id: "news-open-standards-matrix",
    title: "Open Federation Standards Gain Traction for Cross-Platform Team Communication",
    category: "Developer Ecosystem",
    source: "Open Source Tech Dispatch",
    author: "Sofia Rossi",
    readTime: "3 min read",
    date: "Aug 19, 2026",
    summary:
      "New protocol bridges allow disparate enterprise communication hubs to exchange direct messages and secure group threads without vendor lock-in.",
    content: `Interoperability initiatives continue to gain momentum across the global software landscape.

The Future of Federated Messaging:
• Standardized webhook schemas and bi-directional bridges enable teams using different internal tools to collaborate in shared project rooms.
• RBTChat's extensible API gateway allows easy plug-in connections to CRM systems, ticketing desks, and custom enterprise databases.`,
    tags: ["Federation", "Open Standards", "APIs", "Webhooks"],
    badgeColor: "#14b8a6",
  },
];

const CATEGORIES = [
  "All",
  "Artificial Intelligence",
  "Telecom & Messaging",
  "Cybersecurity & Privacy",
  "SaaS & Cloud",
  "Developer Ecosystem",
];

const SAVED_NEWS_KEY = "rbtchat_saved_news";

export default function IndustryNews({ currentUser, onNavigate }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticleModal, setActiveArticleModal] = useState(null);
  const [savedNews, setSavedNews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_NEWS_KEY)) || [];
    } catch {
      return [];
    }
  });

  const toast = useToast();

  const toggleSaveNews = (articleId, e) => {
    e?.stopPropagation();
    setSavedNews((prev) => {
      const next = prev.includes(articleId)
        ? prev.filter((id) => id !== articleId)
        : [...prev, articleId];
      try {
        localStorage.setItem(SAVED_NEWS_KEY, JSON.stringify(next));
      } catch {}
      if (!prev.includes(articleId)) {
        toast.success("Article saved to your reading list!", "Bookmark Saved");
      } else {
        toast.info("Article removed from reading list.", "Removed");
      }
      return next;
    });
  };

  const handleShare = (article, e) => {
    e?.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin} - ${article.title}`);
      toast.success("Article link copied to clipboard!", "Link Copied");
    } else {
      toast.info(`Sharing: ${article.title}`, "Share");
    }
  };

  const filteredArticles = useMemo(() => {
    return NEWS_ARTICLES.filter((art) => {
      const matchesCat = selectedCategory === "All" || art.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const featuredArticle = NEWS_ARTICLES[0];

  return (
    <div className="news-page">
      {/* ── Breaking News Ticker ────────────────────────────── */}
      <div className="news-pulse-ticker">
        <div className="news-pulse-badge">
          <span className="news-pulse-dot" />
          <span>INDUSTRY PULSE</span>
        </div>
        <div className="news-pulse-text">
          <span>⚡ Global RCS user base reaches 1.8B+ active endpoints</span>
          <span className="news-pulse-sep">•</span>
          <span>🔒 Post-quantum key agreement standards formalized for messaging</span>
          <span className="news-pulse-sep">•</span>
          <span>🤖 Sub-200ms real-time voice translation arrives in enterprise chat</span>
        </div>
      </div>

      {/* ── Hero Banner ─────────────────────────────────────── */}
      <section className="news-hero">
        <div className="news-hero-content">
          <div className="news-pill-badge">
            <span>📡 TECH &amp; COMMUNICATIONS DISPATCH</span>
          </div>

          <h1 className="news-hero-title">Industry News &amp; Insights</h1>
          <p className="news-hero-desc">
            Stay ahead of the curve with breaking updates on generative AI, telecom protocols, post-quantum encryption, and cloud architecture.
          </p>

          <div className="news-search-wrap">
            <svg
              className="news-search-icon"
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
              className="news-search-input"
              placeholder="Search news, AI breakthroughs, security alerts, protocols..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="news-search-clear"
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="news-stats-card">
          <div className="news-stat-box">
            <span className="news-stat-val">24/7</span>
            <span className="news-stat-label">Live Feed Updates</span>
          </div>
          <div className="news-stat-divider" />
          <div className="news-stat-box">
            <span className="news-stat-val">{NEWS_ARTICLES.length}</span>
            <span className="news-stat-label">Curated Stories</span>
          </div>
          <div className="news-stat-divider" />
          <div className="news-stat-box">
            <span className="news-stat-val">{savedNews.length}</span>
            <span className="news-stat-label">Saved Articles</span>
          </div>
        </div>
      </section>

      {/* ── Featured Top Story ──────────────────────────────── */}
      {!searchQuery && selectedCategory === "All" && featuredArticle && (
        <section
          className="news-spotlight"
          onClick={() => setActiveArticleModal(featuredArticle)}
        >
          <div className="news-spotlight-top">
            <span className="news-badge-top-story">🔥 TOP STORY OF THE DAY</span>
            <span className="news-spotlight-cat">{featuredArticle.category}</span>
          </div>

          <h2 className="news-spotlight-title">{featuredArticle.title}</h2>
          <p className="news-spotlight-desc">{featuredArticle.summary}</p>

          <div className="news-spotlight-footer">
            <div className="news-source-block">
              <strong>{featuredArticle.source}</strong>
              <span>By {featuredArticle.author} • {featuredArticle.readTime} • {featuredArticle.date}</span>
            </div>

            <div className="news-spotlight-actions">
              <button
                type="button"
                className={`news-icon-btn ${savedNews.includes(featuredArticle.id) ? "saved" : ""}`}
                onClick={(e) => toggleSaveNews(featuredArticle.id, e)}
                title={savedNews.includes(featuredArticle.id) ? "Saved" : "Save for later"}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill={savedNews.includes(featuredArticle.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>

              <button
                type="button"
                className="news-icon-btn"
                onClick={(e) => handleShare(featuredArticle, e)}
                title="Share article"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </button>

              <button
                type="button"
                className="news-read-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveArticleModal(featuredArticle);
                }}
              >
                <span>Read Full Story</span>
                <span>➔</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── Category Filters ────────────────────────────────── */}
      <section className="news-categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`news-cat-btn ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </section>

      {/* ── News Grid ───────────────────────────────────────── */}
      <section className="news-grid-section">
        <div className="news-grid-header">
          <h3>
            Latest Stories &amp; Reports
            <span className="news-count">({filteredArticles.length})</span>
          </h3>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="news-empty">
            <div className="news-empty-icon">📰</div>
            <h4>No news stories found</h4>
            <p>Try searching for a different keyword or select another category.</p>
          </div>
        ) : (
          <div className="news-grid">
            {filteredArticles.map((art) => {
              const isSaved = savedNews.includes(art.id);

              return (
                <article
                  key={art.id}
                  className="news-card"
                  onClick={() => setActiveArticleModal(art)}
                >
                  <div className="news-card-header">
                    <span className="news-card-cat">{art.category}</span>
                    <span className="news-card-readtime">{art.readTime}</span>
                  </div>

                  <h4 className="news-card-title">{art.title}</h4>
                  <p className="news-card-desc">{art.summary}</p>

                  <div className="news-card-tags">
                    {art.tags.map((tag) => (
                      <span key={tag} className="news-tag-chip">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="news-card-footer">
                    <div className="news-card-meta">
                      <strong>{art.source}</strong>
                      <small>{art.date}</small>
                    </div>

                    <div className="news-card-actions">
                      <button
                        type="button"
                        className={`news-mini-btn ${isSaved ? "saved" : ""}`}
                        onClick={(e) => toggleSaveNews(art.id, e)}
                        title={isSaved ? "Saved" : "Save for later"}
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className="news-mini-btn"
                        onClick={(e) => handleShare(art, e)}
                        title="Share article"
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="18" cy="5" r="3" />
                          <circle cx="6" cy="12" r="3" />
                          <circle cx="18" cy="19" r="3" />
                          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Article Reader Modal ────────────────────────────── */}
      {activeArticleModal && (
        <div className="news-modal-backdrop" onClick={() => setActiveArticleModal(null)}>
          <div
            className="news-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="news-modal-header">
              <div className="news-modal-meta">
                <span className="news-card-cat">{activeArticleModal.category}</span>
                <span className="news-card-readtime">{activeArticleModal.readTime}</span>
              </div>
              <button
                type="button"
                className="news-modal-close"
                onClick={() => setActiveArticleModal(null)}
              >
                ✕
              </button>
            </div>

            <div className="news-modal-body">
              <h2 className="news-modal-title">{activeArticleModal.title}</h2>

              <div className="news-modal-byline">
                <div>
                  <strong>{activeArticleModal.source}</strong>
                  <span>Published on {activeArticleModal.date} • Author: {activeArticleModal.author}</span>
                </div>

                <div className="news-modal-quick-actions">
                  <button
                    type="button"
                    className={`news-action-pill ${savedNews.includes(activeArticleModal.id) ? "saved" : ""}`}
                    onClick={(e) => toggleSaveNews(activeArticleModal.id, e)}
                  >
                    <span>{savedNews.includes(activeArticleModal.id) ? "★ Saved" : "☆ Save"}</span>
                  </button>

                  <button
                    type="button"
                    className="news-action-pill"
                    onClick={(e) => handleShare(activeArticleModal, e)}
                  >
                    <span>🔗 Share Link</span>
                  </button>
                </div>
              </div>

              <div className="news-modal-article-text">
                {activeArticleModal.content.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="news-modal-tags">
                {activeArticleModal.tags.map((tag) => (
                  <span key={tag} className="news-tag-chip">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
