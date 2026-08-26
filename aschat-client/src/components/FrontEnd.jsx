import { useMemo, useState } from "react";
import { DEFAULT_CONFIG, useFrontendConfig } from "../frontendConfig";
import { useToast } from "../context/ToastContext";
import "./FrontEnd.css";

const SECTION_LABELS = {
  pricing: "Pricing",
  platform: "Platform",
  workflow: "Workflow",
  security: "Security",
  review: "Review",
  faq: "FAQ",
  appearance: "Appearance",
  login: "Login",
  footer: "Footer",
};

function formatList(value) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function FrontEnd() {
  const { config, setConfig, resetConfig } = useFrontendConfig();
  const [activeSection, setActiveSection] = useState("pricing");
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [previewCycle, setPreviewCycle] = useState("monthly");
  const toast = useToast();

  const sectionKeys = useMemo(() => Object.keys(SECTION_LABELS), []);

  const updateSection = (section, updates) => {
    setConfig((current) => ({
      ...current,
      [section]: {
        ...current[section],
        ...updates,
      },
    }));
  };

  const handleSave = () => {
    setConfig((current) => ({ ...current }));
    setShowSavedToast(true);
    toast.success("Frontend configuration saved and live on landing page!", "Configuration Saved");
    setTimeout(() => {
      setShowSavedToast(false);
    }, 3000);
  };

  const handleReset = async () => {
    const confirmed = await toast.confirm({
      title: "Reset Configuration",
      message: "Are you sure you want to reset all frontend settings to their factory defaults?",
      confirmText: "Reset Defaults",
      cancelText: "Cancel",
      isDanger: true,
    });

    if (confirmed) {
      resetConfig();
      setShowSavedToast(true);
      toast.info("All landing page settings have been reset to default values.", "Settings Reset");
      setTimeout(() => {
        setShowSavedToast(false);
      }, 3000);
    }
  };

  const activeConfig = config[activeSection] || {};

  // Plan editing helpers
  const getPlans = () => {
    if (config.pricing?.plans && Array.isArray(config.pricing.plans) && config.pricing.plans.length > 0) {
      return config.pricing.plans;
    }
    return DEFAULT_CONFIG.pricing.plans;
  };

  const updatePlan = (index, updates) => {
    const currentPlans = [...getPlans()];
    currentPlans[index] = { ...currentPlans[index], ...updates };
    updateSection("pricing", { plans: currentPlans });
  };

  const addPlan = () => {
    const currentPlans = [...getPlans()];
    currentPlans.push({
      id: `plan_${Date.now()}`,
      name: "New Tier",
      badge: "Popular tier",
      priceMonthly: "₹499",
      priceYearly: "₹5,499",
      cadenceMonthly: "/ month",
      cadenceYearly: "/ year",
      description: "Custom features for your workspace needs.",
      features: ["Custom workspace features", "Priority support", "Analytics dashboard"],
      buttonLabel: "Select Tier",
      featured: false,
    });
    updateSection("pricing", { plans: currentPlans });
    toast.success("New pricing plan tier added.", "Plan Created");
  };

  const deletePlan = async (index) => {
    const currentPlans = [...getPlans()];
    if (currentPlans.length <= 1) {
      toast.warning("You must keep at least one pricing plan.", "Cannot Delete");
      return;
    }
    const confirmed = await toast.confirm({
      title: "Delete Plan Tier",
      message: `Are you sure you want to delete "${currentPlans[index]?.name || "this plan"}"?`,
      confirmText: "Delete Plan",
      cancelText: "Cancel",
      isDanger: true,
    });
    if (confirmed) {
      currentPlans.splice(index, 1);
      updateSection("pricing", { plans: currentPlans });
      toast.info("Pricing plan deleted.", "Plan Removed");
    }
  };

  const renderSectionForm = () => {
    switch (activeSection) {
      case "pricing": {
        const plans = getPlans();
        return (
          <>
            <label>
              Main Section Headline
              <input
                value={activeConfig.headline || ""}
                onChange={(event) => updateSection("pricing", { headline: event.target.value })}
                placeholder="Flexible plans for every team"
              />
            </label>
            <label>
              Main Section Description
              <textarea
                value={activeConfig.description || ""}
                onChange={(event) => updateSection("pricing", { description: event.target.value })}
                placeholder="Customize pricing, billing cycles, and feature tiers from this editor."
              />
            </label>

            <div className="pricing-plans-header">
              <div>
                <h3>Pricing Plans & Tiers ({plans.length})</h3>
                <p>Customize prices, badges, features, and button labels for every tier.</p>
              </div>
              <button type="button" className="add-plan-btn" onClick={addPlan}>
                ➕ Add New Tier
              </button>
            </div>

            <div className="pricing-plans-editor-list">
              {plans.map((plan, index) => {
                const featureText = Array.isArray(plan.features)
                  ? plan.features.join("\n")
                  : plan.features || "";

                return (
                  <div key={plan.id || index} className={`plan-editor-card ${plan.featured ? "featured" : ""}`}>
                    <div className="plan-editor-header">
                      <div className="plan-editor-title">
                        <span className="plan-number">#{index + 1}</span>
                        <strong>{plan.name || "Untitled Tier"}</strong>
                        {plan.badge ? <span className="plan-badge-tag">{plan.badge}</span> : null}
                        {plan.featured ? <span className="plan-featured-tag">★ Featured Card</span> : null}
                      </div>
                      <div className="plan-editor-actions">
                        <label className="featured-toggle-label">
                          <input
                            type="checkbox"
                            checked={Boolean(plan.featured)}
                            onChange={(event) => updatePlan(index, { featured: event.target.checked })}
                          />
                          Featured
                        </label>
                        {plans.length > 1 && (
                          <button
                            type="button"
                            className="delete-plan-btn"
                            onClick={() => deletePlan(index)}
                            title="Delete this plan tier"
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="plan-editor-grid">
                      <label>
                        Plan Name
                        <input
                          value={plan.name || ""}
                          onChange={(event) => updatePlan(index, { name: event.target.value })}
                          placeholder="e.g. Starter, Pro, Enterprise"
                        />
                      </label>
                      <label>
                        Badge Label
                        <input
                          value={plan.badge || ""}
                          onChange={(event) => updatePlan(index, { badge: event.target.value })}
                          placeholder="e.g. Most Popular"
                        />
                      </label>
                      <label>
                        Monthly Price
                        <input
                          value={plan.priceMonthly || ""}
                          onChange={(event) => updatePlan(index, { priceMonthly: event.target.value })}
                          placeholder="e.g. ₹699"
                        />
                      </label>
                      <label>
                        Monthly Cadence
                        <input
                          value={plan.cadenceMonthly || ""}
                          onChange={(event) => updatePlan(index, { cadenceMonthly: event.target.value })}
                          placeholder="e.g. / month"
                        />
                      </label>
                      <label>
                        Yearly Price
                        <input
                          value={plan.priceYearly || ""}
                          onChange={(event) => updatePlan(index, { priceYearly: event.target.value })}
                          placeholder="e.g. ₹8,388"
                        />
                      </label>
                      <label>
                        Yearly Cadence
                        <input
                          value={plan.cadenceYearly || ""}
                          onChange={(event) => updatePlan(index, { cadenceYearly: event.target.value })}
                          placeholder="e.g. / year"
                        />
                      </label>
                      <label className="plan-editor-wide">
                        Button CTA Text
                        <input
                          value={plan.buttonLabel || ""}
                          onChange={(event) => updatePlan(index, { buttonLabel: event.target.value })}
                          placeholder="e.g. Get Started, Choose Starter"
                        />
                      </label>
                      <label className="plan-editor-wide">
                        Tier Description
                        <textarea
                          value={plan.description || ""}
                          onChange={(event) => updatePlan(index, { description: event.target.value })}
                          placeholder="Brief summary of who this plan is for."
                        />
                      </label>
                      <label className="plan-editor-wide">
                        Features List (one per line)
                        <textarea
                          value={featureText}
                          onChange={(event) =>
                            updatePlan(index, {
                              features: event.target.value
                                .split("\n")
                                .map((line) => line.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        );
      }
      case "platform":
        return (
          <>
            <label>
              Headline
              <input
                value={activeConfig.headline || ""}
                onChange={(event) => updateSection("platform", { headline: event.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                value={activeConfig.description || ""}
                onChange={(event) => updateSection("platform", { description: event.target.value })}
              />
            </label>
            <label>
              Platform items (comma separated)
              <input
                value={(activeConfig.items || []).join(", ")}
                onChange={(event) => updateSection("platform", { items: formatList(event.target.value) })}
              />
            </label>
          </>
        );
      case "workflow":
        return (
          <>
            <label>
              Headline
              <input
                value={activeConfig.headline || ""}
                onChange={(event) => updateSection("workflow", { headline: event.target.value })}
              />
            </label>
            <label>
              Workflow steps (one per line)
              <textarea
                value={(activeConfig.steps || []).join("\n")}
                onChange={(event) =>
                  updateSection("workflow", {
                    steps: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean),
                  })
                }
              />
            </label>
          </>
        );
      case "security":
        return (
          <>
            <label>
              Headline
              <input
                value={activeConfig.headline || ""}
                onChange={(event) => updateSection("security", { headline: event.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                value={activeConfig.description || ""}
                onChange={(event) => updateSection("security", { description: event.target.value })}
              />
            </label>
            {(activeConfig.bullets || []).map((bullet, index) => (
              <label key={index}>
                Security bullet {index + 1}
                <input
                  value={bullet}
                  onChange={(event) => {
                    const nextBullets = [...(activeConfig.bullets || [])];
                    nextBullets[index] = event.target.value;
                    updateSection("security", { bullets: nextBullets });
                  }}
                />
              </label>
            ))}
          </>
        );
      case "review":
        return (
          <>
            <label>
              Headline
              <input
                value={activeConfig.headline || ""}
                onChange={(event) => updateSection("review", { headline: event.target.value })}
              />
            </label>
            <label>
              Reviewer name
              <input
                value={activeConfig.name || ""}
                onChange={(event) => updateSection("review", { name: event.target.value })}
              />
            </label>
            <label>
              Role / title
              <input
                value={activeConfig.role || ""}
                onChange={(event) => updateSection("review", { role: event.target.value })}
              />
            </label>
            <label>
              Company / Brand
              <input
                value={activeConfig.company || ""}
                onChange={(event) => updateSection("review", { company: event.target.value })}
              />
            </label>
            <label>
              Quote
              <textarea
                value={activeConfig.quote || ""}
                onChange={(event) => updateSection("review", { quote: event.target.value })}
              />
            </label>
            <label>
              Rating (1-5)
              <input
                type="number"
                min="1"
                max="5"
                value={activeConfig.rating || 5}
                onChange={(event) => updateSection("review", { rating: Number(event.target.value) })}
              />
            </label>
          </>
        );
      case "faq":
        return (
          <>
            <label>
              Headline
              <input
                value={activeConfig.headline || ""}
                onChange={(event) => updateSection("faq", { headline: event.target.value })}
              />
            </label>
            {(activeConfig.questions || []).map((item, index) => (
              <div className="faq-row" key={index}>
                <label>
                  Question {index + 1}
                  <input
                    value={item.question || ""}
                    onChange={(event) => {
                      const nextQuestions = [...(activeConfig.questions || [])];
                      nextQuestions[index] = { ...nextQuestions[index], question: event.target.value };
                      updateSection("faq", { questions: nextQuestions });
                    }}
                  />
                </label>
                <label>
                  Answer {index + 1}
                  <textarea
                    value={item.answer || ""}
                    onChange={(event) => {
                      const nextQuestions = [...(activeConfig.questions || [])];
                      nextQuestions[index] = { ...nextQuestions[index], answer: event.target.value };
                      updateSection("faq", { questions: nextQuestions });
                    }}
                  />
                </label>
              </div>
            ))}
          </>
        );
      case "appearance":
        return (
          <>
            <label>
              Accent color
              <input
                type="color"
                value={activeConfig.accentColor || "#6366f1"}
                onChange={(event) => updateSection("appearance", { accentColor: event.target.value })}
              />
            </label>
            <label>
              Background color
              <input
                type="color"
                value={activeConfig.backgroundColor || "#0f172a"}
                onChange={(event) => updateSection("appearance", { backgroundColor: event.target.value })}
              />
            </label>
            <label>
              Card style
              <select
                value={activeConfig.cardStyle || "Rounded cards"}
                onChange={(event) => updateSection("appearance", { cardStyle: event.target.value })}
              >
                <option>Rounded cards</option>
                <option>Soft shadows</option>
                <option>Sharp edges</option>
              </select>
            </label>
            <label>
              Button style
              <select
                value={activeConfig.buttonStyle || "Solid button"}
                onChange={(event) => updateSection("appearance", { buttonStyle: event.target.value })}
              >
                <option>Solid button</option>
                <option>Outlined button</option>
                <option>Ghost button</option>
              </select>
            </label>
          </>
        );
      case "login":
        return (
          <>
            <label>
              Headline
              <input
                value={activeConfig.headline || ""}
                onChange={(event) => updateSection("login", { headline: event.target.value })}
              />
            </label>
            <label>
              Subtext
              <textarea
                value={activeConfig.subtext || ""}
                onChange={(event) => updateSection("login", { subtext: event.target.value })}
              />
            </label>
            <label>
              Email placeholder
              <input
                value={activeConfig.emailPlaceholder || ""}
                onChange={(event) => updateSection("login", { emailPlaceholder: event.target.value })}
              />
            </label>
            <label>
              Password placeholder
              <input
                value={activeConfig.passwordPlaceholder || ""}
                onChange={(event) => updateSection("login", { passwordPlaceholder: event.target.value })}
              />
            </label>
            <label>
              Button label
              <input
                value={activeConfig.buttonLabel || ""}
                onChange={(event) => updateSection("login", { buttonLabel: event.target.value })}
              />
            </label>
          </>
        );
      case "footer":
        return (
          <>
            <label>
              Brand Name
              <input
                value={activeConfig.brandName || ""}
                onChange={(event) => updateSection("footer", { brandName: event.target.value })}
              />
            </label>
            <label>
              Brand Short Logo Box Text
              <input
                value={activeConfig.brandShort || ""}
                onChange={(event) => updateSection("footer", { brandShort: event.target.value })}
              />
            </label>
            <label>
              Tagline
              <input
                value={activeConfig.tagline || ""}
                onChange={(event) => updateSection("footer", { tagline: event.target.value })}
              />
            </label>
            <label>
              Footer Description
              <textarea
                value={activeConfig.description || ""}
                onChange={(event) => updateSection("footer", { description: event.target.value })}
              />
            </label>
            <label>
              Contact Email
              <input
                value={activeConfig.email || ""}
                onChange={(event) => updateSection("footer", { email: event.target.value })}
              />
            </label>
            <label>
              Contact Phone
              <input
                value={activeConfig.phone || ""}
                onChange={(event) => updateSection("footer", { phone: event.target.value })}
              />
            </label>
            <label>
              Copyright / Bottom Text
              <input
                value={activeConfig.bottomText || ""}
                onChange={(event) => updateSection("footer", { bottomText: event.target.value })}
              />
            </label>
          </>
        );
      default:
        return null;
    }
  };

  const previewPlans = getPlans();

  return (
    <div
      className="frontend-editor"
      style={{
        ["--fe-accent"]: config.appearance?.accentColor || "#6366f1",
        ["--fe-bg"]: config.appearance?.backgroundColor || "#0f172a",
      }}
    >
      <div className="frontend-header">
        <div>
          <h1>Frontend Customizer</h1>
          <p>
            Use the sections below to update pricing, platform, workflow, security, reviews, FAQ, appearance, login, and footer content.
          </p>
        </div>
        <div className="frontend-header-actions">
          {showSavedToast && <span className="save-toast">✓ Saved & Live on Landing Page!</span>}
          <button type="button" className="save-btn" onClick={handleSave}>
            Save Settings
          </button>
          <button type="button" className="reset-btn" onClick={handleReset}>
            Reset Defaults
          </button>
        </div>
      </div>

      <div className="frontend-body">
        <aside className="frontend-sidebar">
          <div className="section-tabs">
            {sectionKeys.map((key) => (
              <button
                key={key}
                type="button"
                className={activeSection === key ? "active" : ""}
                onClick={() => setActiveSection(key)}
              >
                {SECTION_LABELS[key]}
              </button>
            ))}
          </div>
        </aside>

        <main className="frontend-controls">
          <div className="section-header">
            <h2>{SECTION_LABELS[activeSection]}</h2>
            <p>Customize the {SECTION_LABELS[activeSection].toLowerCase()} section content and preview the changes live.</p>
          </div>
          <div className="section-form">{renderSectionForm()}</div>
        </main>

        <section className="frontend-preview">
          <div className="preview-card">
            {/* Live Pricing Preview */}
            <div className="preview-pricing-hero">
              <div className="preview-pricing-header">
                <span className="preview-tag">Live Pricing Preview</span>
                <h2>{config.pricing.headline}</h2>
                <p>{config.pricing.description}</p>
                <div className="preview-cycle-toggle">
                  <button
                    type="button"
                    className={previewCycle === "monthly" ? "active" : ""}
                    onClick={() => setPreviewCycle("monthly")}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    className={previewCycle === "yearly" ? "active" : ""}
                    onClick={() => setPreviewCycle("yearly")}
                  >
                    Yearly
                  </button>
                </div>
              </div>

              <div className="preview-plans-grid">
                {previewPlans.map((plan, index) => {
                  const priceDisplay = previewCycle === "yearly" ? plan.priceYearly : plan.priceMonthly;
                  const cadenceDisplay = previewCycle === "yearly" ? plan.cadenceYearly : plan.cadenceMonthly;
                  const featuresList = Array.isArray(plan.features) ? plan.features : [];

                  return (
                    <div key={plan.id || index} className={`preview-plan-card ${plan.featured ? "featured" : ""}`}>
                      <div className="preview-plan-top">
                        {plan.badge ? <span className="preview-plan-badge">{plan.badge}</span> : null}
                        <strong>{plan.name}</strong>
                      </div>
                      <div className="preview-plan-price">
                        <strong>{priceDisplay}</strong>
                        <span>{cadenceDisplay}</span>
                      </div>
                      <p className="preview-plan-desc">{plan.description}</p>
                      <ul className="preview-plan-features">
                        {featuresList.map((f, fIdx) => (
                          <li key={fIdx}>✓ {f}</li>
                        ))}
                      </ul>
                      <button type="button" className="preview-plan-cta">
                        {plan.buttonLabel || `Choose ${plan.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Other Sections Live Previews */}
            <div className="preview-block">
              <h3>{config.platform.headline}</h3>
              <p>{config.platform.description}</p>
              <ul>
                {(config.platform.items || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="preview-block preview-split">
              <div>
                <h3>{config.workflow.headline}</h3>
                <ol>
                  {(config.workflow.steps || []).map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
              <div>
                <h3>{config.security.headline}</h3>
                <ul>
                  {(config.security.bullets || []).map((bullet, index) => (
                    <li key={index}>{bullet}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="preview-block preview-review">
              <strong>{config.review.rating} / 5</strong>
              <p>“{config.review.quote}”</p>
              <span>
                {config.review.name}, {config.review.role} ({config.review.company})
              </span>
            </div>

            <div className="preview-block preview-faq">
              <h3>FAQ</h3>
              {(config.faq.questions || []).map((item, index) => (
                <div className="faq-item" key={index}>
                  <strong>{item.question}</strong>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>

            <div className="preview-block preview-login-card">
              <h3>{config.login.headline}</h3>
              <p>{config.login.subtext}</p>
              <div className="login-fields">
                <input value={config.login.emailPlaceholder} disabled />
                <input value={config.login.passwordPlaceholder} disabled />
                <button type="button">{config.login.buttonLabel}</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default FrontEnd;
