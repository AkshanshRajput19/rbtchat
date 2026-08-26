import { useEffect, useState } from "react";
import PaymentButton from "./PaymentButton";
import RoleGuard from "./RoleGuard";
import api from "../api";

function formatRelativeTime(dateString) {
  if (!dateString) return "Recently";
  const now = new Date();
  const date = new Date(dateString);
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} mins ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hours ago`;
  if (diffSec < 172800) return "Yesterday";
  return date.toLocaleDateString();
}

function AdminDashboard({ currentUser, onOpenChats }) {
  const [timeframe, setTimeframe] = useState("week");
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [behaviorData, setBehaviorData] = useState(null);
  const [activityList, setActivityList] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState("free");

  const tenantId = currentUser?.tenantId || "default";

  useEffect(() => {
    let isMounted = true;

    const fetchRealAnalytics = async () => {
      setAnalyticsLoading(true);
      try {
        const [dashboardRes, forecastRes, behaviorRes, activityRes] = await Promise.all([
          api.get(`/analytics/dashboard/${tenantId}`, { params: { timeframe } }),
          api.get(`/analytics/forecast/${tenantId}`),
          api.get(`/analytics/behavior/${tenantId}`),
          api.get(`/analytics/activity/${tenantId}`).catch(() => ({ data: { activities: [] } })),
        ]);

        if (isMounted) {
          setDashboardData(dashboardRes.data);
          setForecastData(forecastRes.data);
          setBehaviorData(behaviorRes.data);
          setActivityList(activityRes.data?.activities || []);
        }
      } catch (err) {
        console.error("Error fetching real dashboard analytics:", err);
      } finally {
        if (isMounted) {
          setAnalyticsLoading(false);
        }
      }
    };

    fetchRealAnalytics();

    return () => {
      isMounted = false;
    };
  }, [tenantId, timeframe]);

  const plans = [
    {
      id: "starter",
      name: "Starter",
      price: "₹399/mo",
      features: ["Basic chat", "5 users", "Support bot (limited)"],
    },
    {
      id: "pro",
      name: "Pro",
      price: "₹699/mo",
      features: ["All features", "50 users", "AI insights", "Sales forecasting"],
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "₹999/mo",
      features: ["Unlimited users", "Custom AI", "Dedicated support", "API access"],
    },
  ];

  const metrics = dashboardData?.metrics || {
    totalUsers: 0,
    activeChats: 0,
    totalMessages: 0,
    avgDuration: "0.0",
    avgSentiment: "N/A",
  };

  const funnel = dashboardData?.funnel || {
    visitor: 0,
    signup: 0,
    active: 0,
    premium: 0,
    enterprise: 0,
  };

  const maxFunnel = Math.max(funnel.visitor || 0, 1);

  return (
    <RoleGuard minRole="manager">
      <div className="dashboard-home">
        <div className="dashboard-toolbar">
          <h1>Business Dashboard</h1>

          <div className="dashboard-timeframe-group">
            {["today", "week", "month", "year"].map((value) => (
              <button
                key={value}
                type="button"
                className={`dashboard-timeframe-button ${timeframe === value ? "active" : ""}`}
                onClick={() => setTimeframe(value)}
              >
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </button>
            ))}
          </div>

          <div className="dashboard-toolbar-actions">
            <button type="button" className="btn-primary" onClick={onOpenChats}>
              Open Chats
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              Export Report
            </button>
          </div>
        </div>

        {analyticsLoading ? (
          <div className="dashboard-analytics-loading" style={{ padding: "40px 20px", textAlign: "center" }}>
            <h2>Loading real business metrics...</h2>
          </div>
        ) : (
          <>
            {/* ── REAL TOP LEVEL KPI CARDS ────────────────────────────────── */}
            <div className="dashboard-stats-grid">
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">US</div>
                <div className="dashboard-stat-info">
                  <h3>{metrics.totalUsers ?? 0}</h3>
                  <p>Total Users</p>
                  <span className="dashboard-stat-change neutral">
                    {metrics.totalUsers > 0 ? "Real registered users" : "0 registered users"}
                  </span>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">CH</div>
                <div className="dashboard-stat-info">
                  <h3>{metrics.activeChats ?? 0}</h3>
                  <p>Active Chats</p>
                  <span className="dashboard-stat-change neutral">
                    {metrics.activeChats > 0 ? "Active in this period" : "0 active conversations"}
                  </span>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">MS</div>
                <div className="dashboard-stat-info">
                  <h3>{metrics.totalMessages ?? 0}</h3>
                  <p>Total Messages</p>
                  <span className="dashboard-stat-change neutral">
                    {metrics.totalMessages > 0 ? `${timeframe} volume` : "0 messages"}
                  </span>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">TM</div>
                <div className="dashboard-stat-info">
                  <h3>{metrics.avgDuration ? `${metrics.avgDuration} min` : "0.0 min"}</h3>
                  <p>Avg Chat Duration</p>
                  <span className="dashboard-stat-change neutral">Completed sessions</span>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">CS</div>
                <div className="dashboard-stat-info">
                  <h3>{metrics.avgSentiment || "N/A"}</h3>
                  <p>Customer Sentiment</p>
                  <span className="dashboard-stat-change neutral">Sentiment score</span>
                </div>
              </div>
            </div>

            {/* ── REAL SALES & USER FUNNEL ─────────────────────────────────── */}
            <div className="dashboard-section">
              <h2>
                <span className="section-icon">AI</span>
                Real User & Sales Funnel
              </h2>

              <div className="funnel-container">
                {Object.entries(funnel).map(([stage, count]) => (
                  <div key={stage} className="funnel-step">
                    <div className="funnel-label">
                      <span>{stage.toUpperCase()}</span>
                      <span className="funnel-count">{count ?? 0}</span>
                    </div>

                    <div className="funnel-bar-wrapper">
                      <div
                        className="funnel-bar"
                        style={{
                          width: `${count > 0 ? (count / maxFunnel) * 100 : 0}%`,
                          minWidth: count > 0 ? "8px" : "0px",
                          background:
                            stage === "visitor"
                              ? "#4f46e5"
                              : stage === "signup"
                                ? "#7c3aed"
                                : stage === "active"
                                  ? "#8b5cf6"
                                  : "#a78bfa",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="funnel-stats">
                <span>
                  Conversion: <strong>{dashboardData?.conversionRates?.visitor_to_signup || "0.0"}%</strong>
                </span>
                <span>
                  Return Rate: <strong>{dashboardData?.behavior?.returnRate || "0.0"}%</strong>
                </span>
              </div>
            </div>

            {/* ── REAL SALES FORECAST ──────────────────────────────────────── */}
            <div className="dashboard-section">
              <h2>
                <span className="section-icon">AI</span>
                Sales Forecast & Revenue
              </h2>

              <div className="insights-grid">
                <div className="insight-card" style={{ borderLeftColor: forecastData?.forecast > 0 ? "#4ade80" : "#64748b" }}>
                  <div className="insight-header">
                    <h4>Revenue Forecast</h4>
                    <span className="insight-confidence">{forecastData?.confidence || 0}% confidence</span>
                  </div>

                  <p className="dashboard-forecast-value">₹{forecastData?.forecast || 0}</p>
                  <p>{forecastData?.message || "No sales transaction history recorded yet."}</p>

                  <div className="insight-footer">
                    <span className="insight-type">
                      Total Revenue: ₹{forecastData?.totalRevenue || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── REAL CUSTOMER BEHAVIOR ───────────────────────────────────── */}
            <div className="dashboard-section">
              <h2>
                <span className="section-icon">BH</span>
                Customer Behavior & Engagement
              </h2>

              <div className="insights-grid">
                <div className="insight-card">
                  <h4>Top Topics</h4>
                  {behaviorData?.topTopics && behaviorData.topTopics.length > 0 ? (
                    behaviorData.topTopics.slice(0, 4).map((topic, index) => (
                      <div key={index} className="dashboard-inline-row">
                        <span>#{topic.topic}</span>
                        <span className="dashboard-inline-accent">{topic.count} chats</span>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: "var(--app-text-muted)", fontSize: 13, margin: "6px 0 0" }}>
                      No topics detected yet.
                    </p>
                  )}
                </div>

                <div className="insight-card">
                  <h4>Peak Activity Hours</h4>
                  {behaviorData?.peakHours && behaviorData.peakHours.length > 0 ? (
                    behaviorData.peakHours.map((hour, index) => (
                      <div key={index} className="dashboard-inline-row">
                        <span>🕒 {hour}</span>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: "var(--app-text-muted)", fontSize: 13, margin: "6px 0 0" }}>
                      No message timestamps recorded yet.
                    </p>
                  )}
                </div>

                <div className="insight-card" style={{ borderLeftColor: behaviorData?.atRisk > 0 ? "#f87171" : "#64748b" }}>
                  <h4>Inactive / At Risk Accounts</h4>
                  <p className="dashboard-risk-value">{behaviorData?.atRisk ?? 0}</p>
                  <p>Inactive for 30+ days</p>
                </div>
              </div>

              {behaviorData?.insights && behaviorData.insights.length > 0 && (
                <div className="dashboard-inline-panel" style={{ marginTop: 14 }}>
                  <h4>Live Activity Insights</h4>
                  <ul className="dashboard-inline-list">
                    {behaviorData.insights.map((insight, index) => (
                      <li key={index}>{insight}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* ── REAL RECENT ACTIVITY LOG ─────────────────────────────────── */}
            <div className="dashboard-section">
              <h2>
                <span className="section-icon">RA</span>
                Recent Real Activities
              </h2>

              <div className="activity-list">
                {activityList.length > 0 ? (
                  activityList.map((item) => (
                    <div key={item.id} className={`activity-item ${item.type || "chat"}`}>
                      <div className="activity-dot" />
                      <div className="activity-content">
                        <strong>{item.action}</strong>
                        <span> • {item.user}</span>
                        <span className="activity-time">{formatRelativeTime(item.time)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: "20px", textAlign: "center", color: "var(--app-text-muted)", fontSize: 13 }}>
                    No recent activities recorded yet.
                  </div>
                )}
              </div>
            </div>

            {/* ── SUBSCRIPTION PLANS ───────────────────────────────────────── */}
            <div className="dashboard-section last">
              <h2>
                <span className="section-icon">PL</span>
                Workspace Subscription Plans
              </h2>

              <div className="plans-grid">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`plan-card ${selectedPlan === plan.id ? "plan-selected" : ""}`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    <h3>{plan.name}</h3>
                    <div className="plan-price">{plan.price}</div>

                    <ul className="plan-features">
                      {plan.features.map((feature, index) => (
                        <li key={index}>✓ {feature}</li>
                      ))}
                    </ul>

                    <PaymentButton amount={plan.id === "pro" ? 699 : 999} planName={plan.name} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </RoleGuard>
  );
}

export default AdminDashboard;
