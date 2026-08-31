import {
  FaWhatsapp,
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaYoutube,
  FaXTwitter,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa6";
import { useState, useEffect } from "react";
import { useFrontendConfig } from "../frontendConfig";
import "./PublicLanding.css";
import SubscriptionModal from "./SubscriptionModal";

const ENTERPRISE_YEARLY_PRICE = 11988;
const ENTERPRISE_MONTHLY_PRICE = Math.round(ENTERPRISE_YEARLY_PRICE / 12);

const navItems = [
  { label: "Pricing", id: "pricing" },
  { label: "Platform", id: "features" },
  { label: "Workflow", id: "workflow" },
  { label: "Security", id: "security" },
  { label: "Reviews", id: "reviews" },
  { label: "FAQ", id: "faq" },
];

const featureCards = ({ items, description }) =>
  items.map((item, index) => ({
    eyebrow: item,
    title: item,
    text: description,
    key: `feature-${index}`,
  }));

const workflowStepsFromConfig = (steps) =>
  steps.map((step, index) => ({
    label: `${index + 1}`.padStart(2, "0"),
    title: step,
    text: step,
    key: `workflow-${index}`,
  }));

const faqItemsFromConfig = (questions) =>
  questions.map((item, index) => ({
    ...item,
    key: `faq-${index}`,
  }));

const reviewItemsFromConfig = (review) => [
  {
    name: review.name,
    role: review.role,
    company: review.company || "RBTChat user",
    rating: `${review.rating} / 5`,
    quote: review.quote,
    key: "review-0",
  },
];

const getPricingPlans = (pricingConfig) => {
  if (pricingConfig?.plans && Array.isArray(pricingConfig.plans) && pricingConfig.plans.length > 0) {
    return {
      monthly: pricingConfig.plans.map((plan) => ({
        name: plan.name || "Plan",
        price: plan.priceMonthly || "₹0",
        customPriceDisplay: plan.priceMonthly || null,
        cadence: plan.cadenceMonthly || "/ month",
        badge: plan.badge || "",
        featured: Boolean(plan.featured),
        description: plan.description || "",
        features: Array.isArray(plan.features)
          ? plan.features
          : (plan.features || "").split("\n").map((f) => f.trim()).filter(Boolean),
        buttonLabel: plan.buttonLabel || `Choose ${plan.name}`,
      })),
      yearly: pricingConfig.plans.map((plan) => ({
        name: plan.name || "Plan",
        price: plan.priceYearly || plan.priceMonthly || "₹0",
        customPriceDisplay: plan.priceYearly || plan.priceMonthly || null,
        cadence: plan.cadenceYearly || "/ year",
        badge: plan.badge || "",
        featured: Boolean(plan.featured),
        description: plan.description || "",
        features: Array.isArray(plan.features)
          ? plan.features
          : (plan.features || "").split("\n").map((f) => f.trim()).filter(Boolean),
        buttonLabel: plan.buttonLabel || `Choose ${plan.name}`,
      })),
    };
  }

  const customFeatures = pricingConfig?.features
    ? pricingConfig.features.split(",").map((f) => f.trim()).filter(Boolean)
    : ["AI assists", "Priority support"];

  const customPriceDisplay = pricingConfig?.price || null;
  const customButtonLabel = pricingConfig?.buttonLabel || null;

  return {
    monthly: [
      {
        name: "Try For Free",
        price: 2,
        cadence: "/ week",
        badge: "Autopay trial",
        description: "Free for 1 week with a refundable ₹2 Autopay setup hold.",
        features: ["7-day free trial", "₹2 refundable setup", "Autopay onboarding"],
      },
      {
        name: "Starter",
        price: 399,
        cadence: "/ month",
        badge: "For lean teams",
        description: "Core messaging and basic support tools.",
        features: ["Messaging", "Public landing"],
      },
      {
        name: "Pro",
        price: 699,
        customPriceDisplay,
        cadence: "/ month",
        badge: "Most popular",
        featured: true,
        description: pricingConfig?.description || "AI features and priority support.",
        features: customFeatures.length > 0 ? customFeatures : ["AI assists", "Priority support"],
        buttonLabel: customButtonLabel,
      },
      {
        name: "Enterprise",
        price: ENTERPRISE_MONTHLY_PRICE,
        cadence: "/ month",
        badge: "Scale confidently",
        description: "Advanced controls and rollout support.",
        features: ["Onboarding", "Enterprise support"],
      },
    ],
    yearly: [
      {
        name: "Try For Free",
        price: 2,
        cadence: "/ week",
        badge: "Autopay trial",
        description: "Free for 1 week with a refundable ₹2 Autopay setup hold.",
        features: ["7-day free trial", "₹2 refundable setup", "Autopay onboarding"],
      },
      {
        name: "Starter",
        price: 4070,
        cadence: "/ year",
        badge: "Annual value",
        description: "Core messaging with annual pricing.",
        features: ["Messaging", "Public landing"],
      },
      {
        name: "Pro",
        price: 8388,
        customPriceDisplay,
        cadence: "/ year",
        badge: "Best for growth",
        featured: true,
        description: pricingConfig?.description || "AI and priority support for growing teams.",
        features: customFeatures.length > 0 ? customFeatures : ["AI assists", "Priority support"],
        buttonLabel: customButtonLabel,
      },
      {
        name: "Enterprise",
        price: ENTERPRISE_YEARLY_PRICE,
        cadence: "/ year",
        badge: "Enterprise rollout",
        description: "Full enterprise features and rollout support.",
        features: ["Onboarding", "Enterprise support"],
      },
    ],
  };
};

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

function PublicLanding({ onLogin, onRegister, theme, onThemeChange }) {
  const { config } = useFrontendConfig();
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [selectedSubscriptionPlan, setSelectedSubscriptionPlan] = useState("Starter");
  const isLight = theme === "light";

  const pricingPlans = getPricingPlans(config?.pricing);

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const openSubscriptionModal = (planName) => {
    setSelectedSubscriptionPlan(planName);
    setIsSubscriptionOpen(true);
  };

  // Normalize heading text inside the landing page to title case
  useEffect(() => {
    try {
      const headings = document.querySelectorAll(
        ".public-page h1, .public-page h2, .public-page h3, .public-page h4, .public-page h5, .public-page h6"
      );

      headings.forEach((h) => {
        const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null, false);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);

        textNodes.forEach((node) => {
          const txt = node.nodeValue || "";
          const transformed = txt
            .toLowerCase()
            .replace(/\b(\p{L})/gu, (m) => m.toUpperCase());
          node.nodeValue = transformed;
        });
      });
    } catch (err) {
      // fail silently
    }
  }, []);

  return (
    <div
      className="public-page"
      style={{
        "--fe-accent": config?.appearance?.accentColor || "#6366f1",
        "--fe-bg": config?.appearance?.backgroundColor || "#0f172a",
      }}
    >
      <div className="public-noise" aria-hidden="true" />
      <div className="public-glow public-glow--left" aria-hidden="true" />
      <div className="public-glow public-glow--right" aria-hidden="true" />

      <header className="public-nav-shell">
        <div className="public-nav">
          <div className="public-brand">
            <div className="public-brand-mark">
              <img src="/logo.png" alt="RBTChat" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </div>
          <div className="public-brand-copy">
            <strong>RBTChat</strong>
            <span>Signal-first conversations for teams that want impact on first view.</span>
          </div>
          </div>

          <nav className="public-nav-links" aria-label="Landing page sections">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="public-nav-link"
                onClick={() => scrollToSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="public-nav-actions">
            {/* Glowing Sun / Moon Compact Toggle Button (no text, minimal space) */}
            <button
              type="button"
              className={`auth-theme-icon-btn ${isLight ? "is-light" : "is-dark"}`}
              onClick={() => onThemeChange && onThemeChange(isLight ? "dark" : "light")}
              title={isLight ? "Switch to Dark Mode (Moon)" : "Switch to Light Mode (Sun)"}
              aria-label={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {isLight ? (
                <svg
                  className="auth-glow-icon moon-symbol"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg
                  className="auth-glow-icon sun-symbol"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="5" fill="#facc15" stroke="#eab308" />
                  <line x1="12" y1="1" x2="12" y2="3" stroke="#facc15" />
                  <line x1="12" y1="21" x2="12" y2="23" stroke="#facc15" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="#facc15" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="#facc15" />
                  <line x1="1" y1="12" x2="3" y2="12" stroke="#facc15" />
                  <line x1="21" y1="12" x2="23" y2="12" stroke="#facc15" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="#facc15" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="#facc15" />
                </svg>
              )}
            </button>

            <button type="button" className="public-login-btn" onClick={onLogin}>
              Login
            </button>
            <button type="button" className="public-primary-btn" onClick={onRegister}>
              Get Started
            </button>
          </div>
        </div>
      </header>
                
      <main className="public-main">
        <section className="public-hero">
          <div className="public-copy">
            <p className="public-eyebrow">Unified messaging platform</p>

            <h1>One Platform Every Conversation</h1>
            <p className="public-description">
              A single app for messaging, calls, and AI-assisted replies.
            </p>

           <div className="public-cta-row">
              <button type="button" className="public-primary-btn" onClick={onRegister}>
                Start Free
              </button>
              <button type="button" className="public-secondary-btn" onClick={onLogin}>
                Open Login
              </button>
            </div>

            <div className="public-proof-grid">
              <div className="public-proof-card">
                <strong>10k+</strong>
                <span>Conversations handled monthly</span>
              </div>
              <div className="public-proof-card">
                <strong>98%</strong>
                <span>Customer satisfaction score</span>
              </div>
              <div className="public-proof-card">
                <strong>24/7</strong>
                <span>AI-assisted support coverage</span>
              </div>
            </div>
          </div>
          <div className="public-visual">
            <p className="public-eyebrow">Why teams switch</p>
            <h2 style={{ maxWidth: "30ch", lineHeight: 1.15, margin: "1rem 0" }}>
              "We stopped losing conversations the day we moved to RBTChat."
            </h2>
            <p className="public-description">
              One inbox for every channel, AI drafts that sound like your team,
              and a support workflow that finally keeps up with real customers.
            </p>
          </div>
        </section>
        
        <section className="public-status-strip" aria-label="Product focus">
          <div>
            <span>Audience</span>
            <strong>Support, sales, and modern client teams</strong>
          </div>
          <div>
            <span>Experience</span>
            <strong>Purple glitch-event visuals with a sharper launch feel</strong>
          </div>
          <div>
            <span>Flow</span>
            <strong>Homepage first, authentication second, workspace always connected</strong>
          </div>
        </section>

        <section className="public-feature-section" id="features">
          <div className="public-section-copy">
            <p className="public-section-eyebrow">Platform</p>
            <h2>{config.platform.headline}</h2>
            <p>{config.platform.description}</p>
          </div>

          <div className="public-feature-grid">
            {featureCards(config.platform).map((card) => (
              <article key={card.key} className="public-feature-card">
                <p>{card.eyebrow}</p>
                <h3>{card.title}</h3>
                <span>{card.text}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="public-workflow-section" id="workflow">
          <div className="public-section-copy">
            <p className="public-section-eyebrow">Workflow</p>
            <h2>{config.workflow.headline}</h2>
          </div>

          <div className="public-workflow-list">
            {workflowStepsFromConfig(config.workflow.steps).map((step) => (
              <article key={step.key} className="public-workflow-card">
                <span>{step.label}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="public-pricing-section" id="pricing">
          <div className="public-section-copy public-section-copy--with-toggle">
            <div>
              <p className="public-section-eyebrow">Pricing</p>
              <h2>{config.pricing.headline}</h2>
              <p>{config.pricing.description}</p>
            </div>

            <div className="public-pricing-toggle" role="tablist" aria-label="Pricing cadence">
              {["monthly", "yearly"].map((cycle) => (
                <button
                  key={cycle}
                  type="button"
                  role="tab"
                  aria-selected={billingCycle === cycle}
                  className={`public-pricing-toggle-btn${billingCycle === cycle ? " is-active" : ""}`}
                  onClick={() => setBillingCycle(cycle)}
                >
                  {cycle === "monthly" ? "Monthly" : "Yearly"}
                </button>
              ))}
            </div>
          </div>

          <div className="public-pricing-grid">
            {pricingPlans[billingCycle].map((plan) => (
              <article
                key={`${billingCycle}-${plan.name}`}
                className={`public-plan-card${plan.featured ? " public-plan-card--featured" : ""}`}
              >
                <div className="public-plan-topline">
                  <span>{plan.badge}</span>
                  <strong>{plan.name}</strong>
                </div>

                <div className="public-plan-price">
                  <h3>{plan.customPriceDisplay ? plan.customPriceDisplay : formatPrice(plan.price)}</h3>
                  <p>{plan.cadence}</p>
                </div>

                <p className="public-plan-description">{plan.description}</p>

                <div className="public-plan-features">
                  {plan.features.map((feature) => (
                    <span key={feature}>{feature}</span>
                  ))}
                </div>

                <button
                  type="button"
                  className="public-plan-action"
                  onClick={() => openSubscriptionModal(plan.name)}
                >
                  {plan.buttonLabel ? plan.buttonLabel : `Choose ${plan.name}`}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="public-security-section" id="security">
          <div className="public-security-panel">
            <div className="public-security-copy">
              <p className="public-section-eyebrow">Security</p>
              <h2>{config.security.headline}</h2>
              <p>{config.security.description || "A clear public homepage that keeps login and registration focused and secure."}</p>
            </div>

            <div className="public-security-points">
              {config.security.bullets.map((bullet, index) => (
                <div key={index}>
                  <strong>{bullet}</strong>
                  <span>&nbsp;</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="public-reviews-section" id="reviews">
          <div className="public-section-copy">
            <p className="public-section-eyebrow">Reviews</p>
            <h2>{config.review?.headline || "Teams respond better when the product already feels trustworthy before sign-in"}</h2>
          </div>

          <div className="public-review-grid">
            {reviewItemsFromConfig(config.review).map((review) => (
              <article key={review.key} className="public-review-card">
                <div className="public-review-rating">{review.rating}</div>
                <p className="public-review-quote">&ldquo;{review.quote}&rdquo;</p>
                <div className="public-review-meta">
                  <strong>{review.name}</strong>
                  <span>{review.role}</span>
                  <span>{review.company}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="public-faq-section" id="faq">
          <div className="public-section-copy">
            <p className="public-section-eyebrow">FAQ</p>
            <h2>{config.faq?.headline || "Short answers for the public experience"}</h2>
          </div>

          <div className="public-faq-grid">
            {faqItemsFromConfig(config.faq.questions).map((item) => (
              <article key={item.key} className="public-faq-card">
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="public-footer">

  <div className="public-footer-container">

    <div className="public-footer-about">

      <div className="public-footer-logo">
        <div className="public-footer-logo-box">RB</div>
        <div>
          <h2>REALBELL</h2>
          <span>Campaign Platform</span>
        </div>
      </div>

      <p>
        REALBELL Campaign helps businesses automate customer
        engagement, AI conversations, WhatsApp messaging and
        customer support from one powerful platform.
      </p>

      <div className="public-footer-social">
        <a href="https://facebook.com" target="_blank" rel="noreferrer" title="Facebook" aria-label="Facebook"><FaFacebook /></a>
        <a href="#"><FaWhatsapp /></a>
        <a href="#"><FaInstagram /></a>
        <a href="#"><FaXTwitter /></a>
        <a href="#"><FaLinkedin /></a>
        <a href="#"><FaYoutube /></a>
      </div>

    </div>

    <div className="public-footer-links">
      <h3>Product</h3>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("features")}>Features</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("pricing")}>Pricing</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("workflow")}>Workflow</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("features")}>Automation</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("reviews")}>Reviews</button>
    </div>

    <div className="public-footer-links">
      <h3>Company</h3>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("features")}>About</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("reviews")}>Testimonials</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("security")}>Security</button>
      <button type="button" className="footer-link-btn" onClick={onRegister}>Join Network</button>
      <button type="button" className="footer-link-btn" onClick={onLogin}>Member Login</button>
    </div>

    <div className="public-footer-links">
      <h3>Support</h3>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("faq")}>Help Center</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("security")}>Privacy Policy</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("security")}>Terms & Conditions</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("faq")}>FAQs</button>
      <button type="button" className="footer-link-btn" onClick={onLogin}>Raise Ticket</button>
    </div>

    <div className="public-footer-contact" id="contact">
      <h3>Contact</h3>
      <div className="public-footer-contact-item">
        <FaEnvelope />
        <span>support@rbtchat.com</span>
      </div>
      <div className="public-footer-contact-item">
        <FaPhone />
        <span>+91 (0) 800-RBT-CHAT</span>
      </div>
      <p className="public-footer-desc">
        Empowering businesses with AI-powered messaging,
        automation and customer engagement solutions.
      </p>
    </div>
  </div>

  <div className="public-footer-bottom">
    <p>
      © {new Date().getFullYear()} REALBELL Campaign. All Rights Reserved.
    </p>
    <div className="public-footer-bottom-links">
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("security")}>Privacy</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("security")}>Terms</button>
      <button type="button" className="footer-link-btn" onClick={() => scrollToSection("faq")}>Cookies</button>
    </div>
  </div>
</footer>
    
   
    
      <SubscriptionModal
        isOpen={isSubscriptionOpen}
        onClose={() => setIsSubscriptionOpen(false)}
        initialPlanName={selectedSubscriptionPlan}
        initialBillingCycle={billingCycle}
        pricingPlans={pricingPlans}
      />
    </div>
  );
}

export default PublicLanding;
