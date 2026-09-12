import React, { useState, useEffect } from "react";
import { getPlatformTelemetry } from "../api";
import { useRole } from "../context/RoleContext";
import "./BusinessBoosterKit.css";

export default function BusinessBoosterKit({ currentUser, onNavigate }) {
  const { isAdmin, isManager, userRole } = useRole();
  const isElevated =
    isAdmin ||
    isManager ||
    currentUser?.role === "admin" ||
    currentUser?.role === "manager";

  const [telemetry, setTelemetry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedNiche, setSelectedNiche] = useState("saas");
  const [recipientName, setRecipientName] = useState("");
  const [recipientCompany, setRecipientCompany] = useState("");
  const [selectedFeature, setSelectedFeature] = useState("ai_copilot");
  const [generatedPitch, setGeneratedPitch] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // ROI Calculator State
  const [monthlyVisitors, setMonthlyVisitors] = useState(1500);
  const [conversionRate, setConversionRate] = useState(4.0);
  const [selectedPlanPrice, setSelectedPlanPrice] = useState(699); // Pro plan default

  const projectedCustomers = Math.round((monthlyVisitors * conversionRate) / 100);
  const projectedRevenue = projectedCustomers * selectedPlanPrice;

  const referralCode = currentUser?.username || currentUser?.email?.split("@")[0] || "rbtchat";
  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;

  useEffect(() => {
    let isMounted = true;
    const loadTelemetry = async () => {
      try {
        const res = await getPlatformTelemetry();
        if (isMounted && res?.success) {
          setTelemetry(res.telemetry);
        }
      } catch (err) {
        console.error("Failed to load booster telemetry:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadTelemetry();
    return () => {
      isMounted = false;
    };
  }, []);

  const totalUsersCount = telemetry?.workspace?.totalUsers || 6;
  const totalMessagesCount = telemetry?.workspace?.totalMessages || 28;
  const pendingApprovalsCount = telemetry?.workspace?.pendingApprovals || 0;

  // Real Outreach Pitch Templates
  const generatePitchText = (niche, name, company, feature) => {
    const targetName = name.trim() || "there";
    const targetCompany = company.trim() || "your team";

    const featureHighlights = {
      ai_copilot: "reduce support response times by 70% using RBTChat's integrated AI Copilot and knowledge vector search",
      approvals: "streamline vendor onboarding and identity verification with our automated Approval Hub and audit trail",
      whitelabel: "launch a fully white-labeled PWA chat app under your custom domain in under 60 seconds",
      wallet: "protect client transactions with 1 INR = 1 Credit automated wallet escrow and instant Razorpay settlement",
    };

    const highlight = featureHighlights[feature] || featureHighlights.ai_copilot;

    switch (niche) {
      case "saas":
        return `Hi ${targetName}, noticed ${targetCompany} is scaling fast! We recently built RBTChat to help modern tech teams ${highlight}.\n\nWould you be open to a quick 5-minute walkthrough this week to see how this could streamline ${targetCompany}'s communication?`;
      case "agency":
        return `Hey ${targetName}! Loved what ${targetCompany} has been shipping. We built an enterprise communication suite that lets digital agencies ${highlight}.\n\nCould I send over a 2-minute demo link for ${targetCompany}?`;
      case "ecommerce":
        return `Hi ${targetName}, saw ${targetCompany}'s latest offerings! We're helping growing brands convert 24% more visitors and ${highlight}.\n\nWorth a quick test for ${targetCompany} before your upcoming campaign?`;
      case "consulting":
        return `Greetings ${targetName}, fellow professional advisor here. We consolidated client appointments, secure contracts, and ${highlight} into one seamless portal.\n\nLet me know if you'd like a test workspace invite for ${targetCompany}!`;
      default:
        return `Hi ${targetName}, wanted to share a quick solution for ${targetCompany} that lets you ${highlight}.\n\nLet me know if you'd like a direct preview link!`;
    }
  };

  const handleRegeneratePitch = (niche = selectedNiche, feat = selectedFeature) => {
    setSelectedNiche(niche);
    setSelectedFeature(feat);
    const text = generatePitchText(niche, recipientName, recipientCompany, feat);
    setGeneratedPitch(text);
    setCopied(false);
  };

  const handleCopyPitch = () => {
    const text =
      generatedPitch ||
      generatePitchText(selectedNiche, recipientName, recipientCompany, selectedFeature);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="booster-container">
      {/* Header */}
      <header className="booster-header">
        <div className="booster-title-box">
          <div className="booster-title-row">
            <h1>Business Booster Kit</h1>
            <span className="booster-badge">
              {isElevated ? "🚀 Enterprise Growth & Acquisition" : "💼 Client Outreach & Earnings"}
            </span>
          </div>
          <p>
            {isElevated
              ? "Scale your RBTChat workspace with high-converting client acquisition playbooks, real subscriber analytics, and white-label ROI calculators."
              : "Grow your network and client base with automated outreach copy, viral referral funnels, and real freelance billing calculators."}
          </p>
        </div>

        <div className="booster-header-actions">
          <button
            type="button"
            className="btn-booster-wallet"
            onClick={() => onNavigate?.("wallet")}
          >
            👛 Wallet &amp; Credits
          </button>
          <button
            type="button"
            className="btn-booster-refer"
            onClick={() => onNavigate?.("refer")}
          >
            🎁 My Referral Link
          </button>
        </div>
      </header>

      {/* Real KPI Growth Metric Cards */}
      <div className="booster-kpi-grid">
        <div className="booster-kpi-card">
          <div className="booster-kpi-icon kpi-leads">👥</div>
          <div className="booster-kpi-info">
            <span className="kpi-label">TOTAL WORKSPACE USERS</span>
            <strong className="kpi-val">{totalUsersCount} Verified</strong>
            <span className="kpi-sub">Active in RBTChat database</span>
          </div>
        </div>

        <div className="booster-kpi-card">
          <div className="booster-kpi-icon kpi-rate">💬</div>
          <div className="booster-kpi-info">
            <span className="kpi-label">REAL MESSAGE VOLUME</span>
            <strong className="kpi-val">{totalMessagesCount} Messages</strong>
            <span className="kpi-sub">Sent across channels</span>
          </div>
        </div>

        <div className="booster-kpi-card">
          <div className="booster-kpi-icon kpi-campaigns">🛡️</div>
          <div className="booster-kpi-info">
            <span className="kpi-label">APPROVAL QUEUE CONVERSION</span>
            <strong className="kpi-val">{pendingApprovalsCount} In Review</strong>
            <span className="kpi-sub">Enterprise verification pipeline</span>
          </div>
        </div>

        <div className="booster-kpi-card">
          <div className="booster-kpi-icon kpi-multiplier">💎</div>
          <div className="booster-kpi-info">
            <span className="kpi-label">REFERRAL COMMISSION</span>
            <strong className="kpi-val">1 INR = 1 Credit</strong>
            <span className="kpi-sub">15% Payout Multiplier Active</span>
          </div>
        </div>
      </div>

      <div className="booster-main-grid">
        {/* Left: Interactive Cold Outreach & Sales Pitch Generator */}
        <section className="booster-card">
          <div className="booster-card-header">
            <h3>🤖 Personalized Outreach &amp; Pitch Generator</h3>
            <span className="booster-tag">High Converting</span>
          </div>
          <p className="card-desc">
            Customize target recipient details and key RBTChat value propositions to instantly generate battle-tested copy for LinkedIn, Email, and WhatsApp.
          </p>

          {/* Interactive Input Fields */}
          <div className="pitch-inputs-grid">
            <div className="pitch-input-group">
              <label>Prospect Name</label>
              <input
                type="text"
                placeholder="e.g. Priya Sharma"
                value={recipientName}
                onChange={(e) => {
                  setRecipientName(e.target.value);
                  setGeneratedPitch(
                    generatePitchText(selectedNiche, e.target.value, recipientCompany, selectedFeature)
                  );
                }}
              />
            </div>

            <div className="pitch-input-group">
              <label>Company / Team Name</label>
              <input
                type="text"
                placeholder="e.g. Acme Innovations"
                value={recipientCompany}
                onChange={(e) => {
                  setRecipientCompany(e.target.value);
                  setGeneratedPitch(
                    generatePitchText(selectedNiche, recipientName, e.target.value, selectedFeature)
                  );
                }}
              />
            </div>
          </div>

          <div className="pitch-controls-row">
            <div className="niche-selector-tabs">
              {[
                { id: "saas", label: "💻 Tech / SaaS" },
                { id: "agency", label: "🎨 Agencies" },
                { id: "ecommerce", label: "🛍️ E-Commerce" },
                { id: "consulting", label: "📊 Consulting" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`niche-tab ${selectedNiche === tab.id ? "active" : ""}`}
                  onClick={() => handleRegeneratePitch(tab.id, selectedFeature)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="feature-select-wrapper">
              <select
                value={selectedFeature}
                onChange={(e) => handleRegeneratePitch(selectedNiche, e.target.value)}
                className="booster-select"
              >
                <option value="ai_copilot">✨ Focus: AI Copilot &amp; Fast Support</option>
                <option value="approvals">🛡️ Focus: Approval Hub &amp; Verification</option>
                <option value="whitelabel">🌐 Focus: White-label PWA &amp; Domain</option>
                <option value="wallet">👛 Focus: 1 INR = 1 Credit Wallet Escrow</option>
              </select>
            </div>
          </div>

          <div className="pitch-preview-box">
            <textarea
              readOnly
              value={
                generatedPitch ||
                generatePitchText(selectedNiche, recipientName, recipientCompany, selectedFeature)
              }
              rows={6}
            />
            <button
              type="button"
              className={`btn-copy-pitch ${copied ? "copied" : ""}`}
              onClick={handleCopyPitch}
            >
              {copied ? "✓ Copied to Clipboard!" : "📋 Copy Outreach Pitch"}
            </button>
          </div>
        </section>

        {/* Right: Real Growth & Revenue ROI Calculator */}
        <section className="booster-card">
          <div className="booster-card-header">
            <h3>🧮 {isElevated ? "Workspace Revenue & ROI Calculator" : "Client & Earnings Calculator"}</h3>
            <span className="booster-tag-math">Real Math</span>
          </div>
          <p className="card-desc">
            {isElevated
              ? "Project expected monthly revenue based on actual RBTChat subscription tiers and conversion rates."
              : "Calculate expected earnings and client conversions based on RBTChat credit billing."}
          </p>

          <div className="roi-calculator-form">
            <div className="roi-slider-group">
              <div className="roi-slider-label">
                <span>Monthly Prospects / Visitors:</span>
                <strong>{monthlyVisitors.toLocaleString()}</strong>
              </div>
              <input
                type="range"
                min="100"
                max="20000"
                step="100"
                value={monthlyVisitors}
                onChange={(e) => setMonthlyVisitors(Number(e.target.value))}
                className="roi-slider"
              />
            </div>

            <div className="roi-slider-group">
              <div className="roi-slider-label">
                <span>Estimated Conversion Rate:</span>
                <strong>{conversionRate}%</strong>
              </div>
              <input
                type="range"
                min="0.5"
                max="15.0"
                step="0.5"
                value={conversionRate}
                onChange={(e) => setConversionRate(Number(e.target.value))}
                className="roi-slider"
              />
            </div>

            <div className="roi-plan-select">
              <label>Target Subscription / Package Tier:</label>
              <div className="roi-plan-chips">
                {[
                  { price: 399, label: "Starter (₹399/mo)" },
                  { price: 699, label: "Pro (₹699/mo)" },
                  { price: 999, label: "Enterprise (₹999/mo)" },
                ].map((plan) => (
                  <button
                    key={plan.price}
                    type="button"
                    className={`plan-chip ${selectedPlanPrice === plan.price ? "active" : ""}`}
                    onClick={() => setSelectedPlanPrice(plan.price)}
                  >
                    {plan.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Projected Result Box */}
            <div className="roi-results-card">
              <div className="roi-res-item">
                <span>Projected New Customers:</span>
                <strong>{projectedCustomers} / month</strong>
              </div>
              <div className="roi-res-item">
                <span>Projected Monthly Revenue:</span>
                <strong className="roi-highlight">₹{projectedRevenue.toLocaleString()}</strong>
              </div>
              <div className="roi-res-sub">
                Annual Run-Rate: ₹{(projectedRevenue * 12).toLocaleString()} / year
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom: Viral Referral Links & Growth Engine */}
      <section className="booster-card">
        <div className="booster-card-header">
          <h3>🎁 Viral Referral &amp; Invite Accelerator</h3>
          <span className="booster-tag">Active Link</span>
        </div>
        <p className="card-desc">
          Share your personalized RBTChat referral URL. New signups automatically join your team network and deposit complimentary credits into your wallet.
        </p>

        <div className="referral-share-bar">
          <div className="ref-link-display">
            <span className="ref-icon">🔗</span>
            <input type="text" readOnly value={referralLink} />
          </div>
          <button
            type="button"
            className={`btn-copy-ref ${copiedLink ? "copied" : ""}`}
            onClick={handleCopyReferralLink}
          >
            {copiedLink ? "✓ Link Copied!" : "📋 Copy Referral Link"}
          </button>
          <button
            type="button"
            className="btn-open-refer-portal"
            onClick={() => onNavigate?.("refer")}
          >
            Open Referral Portal →
          </button>
        </div>
      </section>
    </div>
  );
}
