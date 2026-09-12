import { useEffect, useState, useRef } from "react";
import api, { getActiveServerOrigin, getApprovalStatus, submitVerificationForm, uploadVerificationDoc } from "../api";
import { getSocket } from "../socket";
import { useToast } from "../context/ToastContext";
import "./ApprovalCenter.css";

const INDUSTRY_OPTIONS = [
  "EdTech",
  "FinTech & Banking",
  "Enterprise SaaS",
  "Artificial Intelligence & ML",
  "Healthcare & BioTech",
  "E-Commerce & Retail",
  "Cyber Security",
  "Supply Chain & Logistics",
  "Real Estate & PropTech",
  "Media & Entertainment",
  "Other",
];

export default function ApprovalCenter({ currentUser, onLogout, onApproved, theme, onThemeChange }) {
  const toast = useToast();
  const [userData, setUserData] = useState(currentUser || {});
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Form State
  const [form, setForm] = useState({
    entityName: currentUser?.verificationForm?.entityName || currentUser?.organization || currentUser?.name || "",
    taxId: currentUser?.verificationForm?.taxId || "",
    industrySector: currentUser?.verificationForm?.industrySector || "EdTech",
    yearsExperience: currentUser?.verificationForm?.yearsExperience || "1",
    websiteUrl: currentUser?.verificationForm?.websiteUrl || currentUser?.socialLinks?.website || "",
    officeAddress: currentUser?.verificationForm?.officeAddress || "",
    operationalOverview: currentUser?.verificationForm?.operationalOverview || "",
    idDocument: currentUser?.verificationForm?.idDocument || "",
    idDocumentName: currentUser?.verificationForm?.idDocumentName || "",
    incorporationDoc: currentUser?.verificationForm?.incorporationDoc || "",
    incorporationDocName: currentUser?.verificationForm?.incorporationDocName || "",
    confirmedAccurate: currentUser?.verificationForm?.confirmedAccurate ?? true,
  });

  const [idUploading, setIdUploading] = useState(false);
  const [incUploading, setIncUploading] = useState(false);
  const idFileInputRef = useRef(null);
  const incFileInputRef = useRef(null);

  // Fetch latest approval status
  const fetchStatus = async (showToastNotice = false) => {
    try {
      setRefreshing(true);
      const res = await getApprovalStatus();
      if (res?.user) {
        setUserData(res.user);
        if (res.user.verificationForm) {
          setForm((prev) => ({
            ...prev,
            ...res.user.verificationForm,
            entityName: res.user.verificationForm.entityName || res.user.organization || res.user.name || prev.entityName,
          }));
        }

        if (res.user.approvalStatus === "approved") {
          toast.success("Your application has been approved! Dashboard unlocked.", "Access Granted");
          onApproved?.(res.user);
        } else if (showToastNotice) {
          toast.info(`Current status: ${res.user.approvalStatus?.replace("_", " ").toUpperCase()}`, "Status Checked");
        }
      }
    } catch (err) {
      console.warn("Could not fetch approval status:", err);
      if (showToastNotice) {
        toast.error("Could not refresh status. Please try again.", "Error");
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus(false);

    const socket = getSocket();
    if (socket) {
      const handleStatusUpdate = (data) => {
        const myId = String(userData.id || userData._id || currentUser?.id || currentUser?._id);
        if (!data?.userId || String(data.userId) === myId) {
          fetchStatus(false);
        }
      };

      socket.on("approval-status-updated", handleStatusUpdate);
      return () => {
        socket.off("approval-status-updated", handleStatusUpdate);
      };
    }
  }, [userData.id, userData._id, currentUser?.id, currentUser?._id]);

  const approvalStatus = userData.approvalStatus || "pending_form";
  const applicationId = userData.applicationId || `APP-${new Date().getFullYear()}-${(userData.id || userData._id || "1440").toString().slice(-4)}`;

  // Calculate form completion percentage
  const calculateFormCompletion = () => {
    let score = 25; // baseline for account created
    if (form.entityName.trim()) score += 20;
    if (form.taxId.trim()) score += 10;
    if (form.industrySector.trim()) score += 10;
    if (form.yearsExperience.trim()) score += 5;
    if (form.websiteUrl.trim()) score += 5;
    if (form.officeAddress.trim()) score += 5;
    if (form.operationalOverview.trim()) score += 5;
    if (form.idDocument) score += 10;
    if (form.incorporationDoc) score += 5;
    return Math.min(100, score);
  };

  const completionPercent = calculateFormCompletion();

  // File upload handlers
  const handleIdUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIdUploading(true);
      const res = await uploadVerificationDoc(file);
      if (res?.success) {
        setForm((prev) => ({
          ...prev,
          idDocument: res.url,
          idDocumentName: res.originalName || file.name,
        }));
        toast.success("Representative ID document uploaded successfully.", "Uploaded");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload ID document.", "Upload Error");
    } finally {
      setIdUploading(false);
      e.target.value = null;
    }
  };

  const handleIncUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIncUploading(true);
      const res = await uploadVerificationDoc(file);
      if (res?.success) {
        setForm((prev) => ({
          ...prev,
          incorporationDoc: res.url,
          incorporationDocName: res.originalName || file.name,
        }));
        toast.success("Registration proof document uploaded successfully.", "Uploaded");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload registration document.", "Upload Error");
    } finally {
      setIncUploading(false);
      e.target.value = null;
    }
  };

  // Form submit handler
  const handleSubmitForm = async (e) => {
    e.preventDefault();

    const entityName = (form.entityName || userData.organization || userData.name || "Member Organization").trim();

    const payload = {
      entityName,
      taxId: (form.taxId || "N/A").trim(),
      industrySector: form.industrySector || "EdTech",
      yearsExperience: form.yearsExperience || "1",
      websiteUrl: (form.websiteUrl || "").trim(),
      officeAddress: (form.officeAddress || "Registered Workspace / Remote").trim(),
      operationalOverview: (form.operationalOverview || "Institutional member verification and ecosystem onboarding.").trim(),
      idDocument: form.idDocument || "",
      idDocumentName: form.idDocumentName || "",
      incorporationDoc: form.incorporationDoc || "",
      incorporationDocName: form.incorporationDocName || "",
      confirmedAccurate: true,
    };

    try {
      setLoading(true);
      const res = await submitVerificationForm(payload);
      if (res?.success) {
        setUserData(res.user);

        // Sync local storage session
        try {
          const session = JSON.parse(localStorage.getItem("rbtchatSession") || "{}");
          if (session && session.user) {
            session.user = { ...session.user, ...res.user, approvalStatus: "under_review" };
            localStorage.setItem("rbtchatSession", JSON.stringify(session));
          }
        } catch {}

        toast.success("Verification application successfully submitted to Super Admin Review Desk!", "Submitted for Review");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit application. Please try again.", "Submission Error");
    } finally {
      setLoading(false);
    }
  };

  // Format date helper
  const formatDate = (d) => {
    if (!d) return "Recently";
    try {
      const dateObj = new Date(d);
      return dateObj.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recently";
    }
  };

  // Determine active step index (1 to 5)
  let currentStep = 2;
  if (approvalStatus === "under_review") currentStep = 3;
  if (approvalStatus === "approved") currentStep = 5;

  const serverOrigin = getActiveServerOrigin();

  return (
    <div className="approval-page-wrapper">
      {/* ── Hidden file inputs ── */}
      <input
        ref={idFileInputRef}
        type="file"
        accept="image/*,application/pdf"
        style={{ display: "none" }}
        onChange={handleIdUpload}
      />
      <input
        ref={incFileInputRef}
        type="file"
        accept="image/*,application/pdf"
        style={{ display: "none" }}
        onChange={handleIncUpload}
      />

      {/* ── Top Header Navigation Bar ── */}
      <header className="approval-topbar">
        <div className="approval-topbar-brand">
          <div className="approval-logo-mark">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
            </svg>
          </div>
          <strong className="approval-brand-text">RBTChat</strong>
          <span className="approval-center-badge">APPROVAL CENTER</span>
        </div>

        <div className="approval-topbar-user">
          <div className="approval-user-info-pill">
            <span className="approval-user-avatar">
              {(userData.name || "User").slice(0, 2).toUpperCase()}
            </span>
            <div className="approval-user-names">
              <strong>{userData.name}</strong>
              <span>{userData.organization || "RT"} (MENTOR)</span>
            </div>
          </div>

          <button
            type="button"
            className="approval-logout-btn"
            onClick={onLogout}
            title="Sign out from session"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Logout
          </button>
        </div>
      </header>

      {/* ── Main Container ── */}
      <main className="approval-main-container">
        {/* ── Top Card: Ecosystem Verification & Approval + 5-Step Tracker ── */}
        <section className="approval-hero-card">
          <div className="approval-hero-header">
            <div className="approval-hero-title-group">
              <div className="approval-shield-icon">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <h1 className="approval-hero-title">Ecosystem Verification &amp; Approval</h1>
                <p className="approval-hero-subtitle">
                  RBTChat Business Foundation operates a verified institutional network. Super Admin approval is required for full ecosystem access.
                </p>
              </div>
            </div>

            <div className="approval-app-id-pill">
              <span>Application ID:</span>
              <strong>{applicationId}</strong>
            </div>
          </div>

          {/* 5-Step Progress Bar */}
          <div className="approval-steps-row">
            {/* Step 1 */}
            <div className={`approval-step-item ${currentStep >= 1 ? "completed" : ""}`}>
              <div className="approval-step-icon">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
              </div>
              <div className="approval-step-copy">
                <span className="approval-step-num">Step 1</span>
                <strong>Account Created</strong>
              </div>
            </div>

            {/* Step 2 */}
            <div className={`approval-step-item ${currentStep === 2 ? "active" : currentStep > 2 ? "completed" : ""}`}>
              <div className="approval-step-icon">
                {currentStep > 2 ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                ) : (
                  <span>2</span>
                )}
              </div>
              <div className="approval-step-copy">
                <span className="approval-step-num">Step 2</span>
                <strong>Approval Form</strong>
              </div>
            </div>

            {/* Step 3 */}
            <div className={`approval-step-item ${currentStep === 3 ? "active" : currentStep > 3 ? "completed" : ""}`}>
              <div className="approval-step-icon">
                {currentStep > 3 ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                ) : (
                  <span>3</span>
                )}
              </div>
              <div className="approval-step-copy">
                <span className="approval-step-num">Step 3</span>
                <strong>Admin Review</strong>
              </div>
            </div>

            {/* Step 4 */}
            <div className={`approval-step-item ${currentStep === 4 ? "active" : currentStep >= 4 ? "completed" : ""}`}>
              <div className="approval-step-icon">
                {currentStep >= 4 ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                ) : (
                  <span>4</span>
                )}
              </div>
              <div className="approval-step-copy">
                <span className="approval-step-num">Step 4</span>
                <strong>Account Approved</strong>
              </div>
            </div>

            {/* Step 5 */}
            <div className={`approval-step-item ${currentStep === 5 ? "completed active" : ""}`}>
              <div className="approval-step-icon">
                {currentStep === 5 ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                ) : (
                  <span>5</span>
                )}
              </div>
              <div className="approval-step-copy">
                <span className="approval-step-num">Step 5</span>
                <strong>Dashboard Access</strong>
              </div>
            </div>
          </div>
        </section>

        {/* ── Status View Banners ── */}

        {/* Approved Celebration Banner (Step 4 & 5) */}
        {approvalStatus === "approved" && (
          <section className="approval-status-card approved-banner">
            <div className="approval-status-icon-box approved">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </div>
            <div className="approval-status-content">
              <div className="approval-status-tag approved">
                ACCOUNT VERIFIED &amp; APPROVED
              </div>
              <h2 className="approval-status-heading">
                Welcome to the RBTChat Ecosystem!
              </h2>
              <p className="approval-status-text">
                Your credentials have been successfully approved by the Super Admin review desk. Full messaging, live sessions, knowledge stacks, and workspace features are unlocked.
              </p>
              <button
                type="button"
                className="approval-proceed-btn"
                onClick={() => onApproved?.(userData)}
              >
                PROCEED TO DASHBOARD &rarr;
              </button>
            </div>
          </section>
        )}

        {/* Under Super Admin Review Banner (Step 3) */}
        {approvalStatus === "under_review" && (
          <section className="approval-status-card under-review-banner">
            <div className="approval-status-icon-box review">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
              </svg>
            </div>
            <div className="approval-status-content">
              <div className="approval-status-tag-row">
                <span className="approval-status-tag review">UNDER SUPER ADMIN REVIEW</span>
                <span className="approval-status-timestamp">
                  Submitted on {formatDate(userData.verificationForm?.submittedAt || userData.updatedAt)}
                </span>
              </div>
              <h2 className="approval-status-heading">
                Verification Application is in the Review Queue
              </h2>
              <p className="approval-status-text">
                Your verification form and uploaded credentials have been securely delivered to the Super Admin review desk. Most applications are reviewed within 24–48 business hours. You will receive access as soon as clearance is granted.
              </p>
              <div className="approval-status-footer-row">
                <span className="approval-urgent-note">
                  Need urgent clearance? Contact <a href="mailto:support@rbtchat.com">support@rbtchat.com</a>
                </span>
                <button
                  type="button"
                  className="approval-refresh-btn"
                  onClick={() => fetchStatus(true)}
                  disabled={refreshing}
                >
                  <svg className={refreshing ? "spin" : ""} viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 4v6h-6M1 20v-6h6"/>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                  </svg>
                  {refreshing ? "Checking…" : "Refresh Status"}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Changes Requested / Rejected Banner */}
        {approvalStatus === "changes_requested" && (
          <section className="approval-status-card changes-banner">
            <div className="approval-status-icon-box changes">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
            </div>
            <div className="approval-status-content">
              <div className="approval-status-tag changes">CHANGES REQUESTED BY SUPER ADMIN</div>
              <h2 className="approval-status-heading">Revisions Required on Verification Form</h2>
              <p className="approval-status-text">
                {userData.verificationForm?.reviewNotes || "Please review and update the required details or documents below and resubmit."}
              </p>
            </div>
          </section>
        )}

        {/* ── Form Section (Step 2 or Read-Only Summary) ── */}
        <section className="approval-form-card">
          <div className="approval-form-header">
            <div className="approval-form-header-copy">
              <div className="approval-form-icon-title">
                <span className="approval-doc-icon">📋</span>
                <h3 className="approval-form-title">
                  MENTOR Standard Verification &amp; Onboarding Form
                </h3>
              </div>
              <p className="approval-form-subtitle">
                Institutional network identity and compliance credentials verification
              </p>
            </div>

            <div className="approval-form-completion-block">
              <span className="approval-form-completion-label">Completion</span>
              <div className="approval-form-bar-track">
                <div
                  className="approval-form-bar-fill"
                  style={{ width: `${approvalStatus === "under_review" || approvalStatus === "approved" ? 100 : completionPercent}%` }}
                />
              </div>
              <span className="approval-form-percent-text">
                {approvalStatus === "under_review" || approvalStatus === "approved" ? "100%" : `${completionPercent}%`}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmitForm} className="approval-form-grid">
            {/* Field 1: Registered Legal Entity / Org Name */}
            <div className="approval-field-group">
              <label className="approval-field-label">
                Registered Legal Entity / Organization Name <span className="req">*</span>
              </label>
              <input
                type="text"
                className="approval-input"
                placeholder="e.g. Acme Innovations Private Limited / RT / Personal Portfolio"
                value={form.entityName}
                disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                onChange={(e) => setForm({ ...form, entityName: e.target.value })}
              />
            </div>

            {/* Field 2: CIN / Registration / Tax ID */}
            <div className="approval-field-group">
              <label className="approval-field-label">
                CIN / Registration / Tax ID Number <span className="optional-badge">(Optional)</span>
              </label>
              <input
                type="text"
                className="approval-input"
                placeholder="e.g. U72900KA2024PTC123456 / GSTIN / PAN / N/A"
                value={form.taxId}
                disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                onChange={(e) => setForm({ ...form, taxId: e.target.value.toUpperCase() })}
              />
            </div>

            {/* Field 3: Primary Industry Sector */}
            <div className="approval-field-group">
              <label className="approval-field-label">
                Primary Industry Sector
              </label>
              <select
                className="approval-select"
                value={form.industrySector}
                disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                onChange={(e) => setForm({ ...form, industrySector: e.target.value })}
              >
                {INDUSTRY_OPTIONS.map((ind) => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>

            {/* Field 4: Years in Operation / Experience */}
            <div className="approval-field-group">
              <label className="approval-field-label">
                Years in Operation / Experience
              </label>
              <input
                type="number"
                min="0"
                max="50"
                className="approval-input"
                placeholder="Years (e.g. 1)"
                value={form.yearsExperience}
                disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })}
              />
            </div>

            {/* Field 5: Official Website or Portfolio URL */}
            <div className="approval-field-group approval-field-full">
              <label className="approval-field-label">
                Official Website or Portfolio URL <span className="optional-badge">(Optional)</span>
              </label>
              <input
                type="url"
                className="approval-input"
                placeholder="https://yourcompany.com or portfolio link"
                value={form.websiteUrl}
                disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              />
            </div>

            {/* Field 6: Registered Office Address */}
            <div className="approval-field-group approval-field-full">
              <label className="approval-field-label">
                Registered Office Address / City <span className="optional-badge">(Optional)</span>
              </label>
              <input
                type="text"
                className="approval-input"
                placeholder="Complete street, city, state, postal code and country"
                value={form.officeAddress}
                disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
              />
            </div>

            {/* Field 7: Operational Overview & Objective Statement */}
            <div className="approval-field-group approval-field-full">
              <label className="approval-field-label">
                Operational Overview &amp; Objective Statement <span className="optional-badge">(Optional)</span>
              </label>
              <textarea
                rows={3}
                className="approval-textarea"
                placeholder="Briefly describe your institutional focus, mentorship scope, or operational mission in the network..."
                value={form.operationalOverview}
                disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                onChange={(e) => setForm({ ...form, operationalOverview: e.target.value })}
              />
            </div>

            {/* Field 8: Document 1 — Primary Authorized Representative ID Document */}
            <div className="approval-field-group approval-field-full">
              <label className="approval-field-label">
                Primary Authorized Representative ID Document <span className="optional-badge">(Optional)</span>
              </label>
              <div className="approval-upload-row">
                <div className="approval-doc-box">
                  {form.idDocument ? (
                    <div className="approval-uploaded-item">
                      <span className="doc-icon">📄</span>
                      <span className="doc-name">{form.idDocumentName || "Representative_ID_Proof.jpg"}</span>
                      <a
                        href={form.idDocument.startsWith("http") ? form.idDocument : `${serverOrigin}${form.idDocument}`}
                        target="_blank"
                        rel="noreferrer"
                        className="doc-view-link"
                      >
                        View &nearr;
                      </a>
                    </div>
                  ) : (
                    <span className="doc-empty-hint">No document uploaded yet.</span>
                  )}
                </div>

                {approvalStatus !== "under_review" && approvalStatus !== "approved" && (
                  <button
                    type="button"
                    className="approval-upload-btn"
                    onClick={() => idFileInputRef.current?.click()}
                    disabled={idUploading}
                  >
                    {idUploading ? "Uploading…" : form.idDocument ? "Change ID Document" : "↑ Upload ID Document"}
                  </button>
                )}
              </div>
            </div>

            {/* Field 9: Document 2 — Certificate of Incorporation / Registration Proof */}
            <div className="approval-field-group approval-field-full">
              <label className="approval-field-label">
                Certificate of Incorporation / Registration Proof / Resume <span className="optional-badge">(Optional)</span>
              </label>
              <div className="approval-upload-row">
                <div className="approval-doc-box">
                  {form.incorporationDoc ? (
                    <div className="approval-uploaded-item">
                      <span className="doc-icon">📄</span>
                      <span className="doc-name">{form.incorporationDocName || "Registration_Proof.jpg"}</span>
                      <a
                        href={form.incorporationDoc.startsWith("http") ? form.incorporationDoc : `${serverOrigin}${form.incorporationDoc}`}
                        target="_blank"
                        rel="noreferrer"
                        className="doc-view-link"
                      >
                        View &nearr;
                      </a>
                    </div>
                  ) : (
                    <span className="doc-empty-hint">No certificate document uploaded yet.</span>
                  )}
                </div>

                {approvalStatus !== "under_review" && approvalStatus !== "approved" && (
                  <button
                    type="button"
                    className="approval-upload-btn"
                    onClick={() => incFileInputRef.current?.click()}
                    disabled={incUploading}
                  >
                    {incUploading ? "Uploading…" : form.incorporationDoc ? "Change Registration Doc" : "↑ Upload Registration Doc"}
                  </button>
                )}
              </div>
            </div>

            {/* Field 10: Authenticity Confirmation Checkbox */}
            <div className="approval-field-group approval-field-full">
              <label className="approval-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.confirmedAccurate}
                  disabled={approvalStatus === "under_review" || approvalStatus === "approved"}
                  onChange={(e) => setForm({ ...form, confirmedAccurate: e.target.checked })}
                />
                <span>
                  I confirm that all information and documents provided are authentic, accurate, and submitted on behalf of the registered entity. <span className="req">*</span>
                </span>
              </label>
            </div>

            {/* Submit Action (Only if pending or changes requested) */}
            {approvalStatus !== "under_review" && approvalStatus !== "approved" && (
              <div className="approval-submit-row">
                <button
                  type="submit"
                  className="approval-submit-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="approval-btn-spinner" />
                      <span>SUBMITTING TO DESK…</span>
                    </>
                  ) : (
                    <span>SUBMIT FOR SUPER ADMIN REVIEW &rarr;</span>
                  )}
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Audit Trail & Decision History */}
        {Array.isArray(userData.auditTrail) && userData.auditTrail.length > 0 && (
          <section className="approval-audit-card">
            <h4 className="approval-audit-title">
              <span>🕒</span> AUDIT TRAIL &amp; DECISION HISTORY
            </h4>
            <div className="approval-audit-list">
              {userData.auditTrail.map((item, idx) => (
                <div key={idx} className="approval-audit-item">
                  <div className="approval-audit-dot" />
                  <div className="approval-audit-content">
                    <div className="approval-audit-header">
                      <strong className="approval-audit-action">{item.action}</strong>
                      <span className="approval-audit-by">by {item.performedBy || "System"}</span>
                      <span className="approval-audit-time">{formatDate(item.timestamp)}</span>
                    </div>
                    <p className="approval-audit-desc">{item.details}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
