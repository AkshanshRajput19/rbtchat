import { useEffect, useState } from "react";
import {
  getActiveServerOrigin,
  getPendingApprovals,
  reviewApplication,
  createApplicant,
  updateApplication,
  deleteApplication,
  bulkApprovalAction,
} from "../api";
import { getSocket } from "../socket";
import { useToast } from "../context/ToastContext";
import "./ApprovalHub.css";

const INDUSTRY_SECTORS = [
  "Technology & Software",
  "EdTech & Education",
  "Healthcare & Biotech",
  "E-Commerce & Retail",
  "Finance & FinTech",
  "Marketing & Media",
  "Consulting & Professional Services",
  "Logistics & Supply Chain",
  "Real Estate & PropTech",
  "Manufacturing & Industrial",
  "General / Other",
];

export default function ApprovalHub({ currentUser }) {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "table"
  const [actionLoading, setActionLoading] = useState(false);

  // Selection for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals state
  const [inspectApp, setInspectApp] = useState(null);
  const [inspectNotes, setInspectNotes] = useState("");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    phoneNumber: "",
    entityName: "",
    industrySector: "Technology & Software",
    taxId: "",
    operationalOverview: "",
    role: "user",
    approvalStatus: "under_review",
    reviewNotes: "",
  });

  const [editModalApp, setEditModalApp] = useState(null);
  const [editForm, setEditForm] = useState({});

  const [rejectModalApp, setRejectModalApp] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const [deleteModalApp, setDeleteModalApp] = useState(null);

  // Fetch applications from server
  const fetchApplications = async (showNotice = false) => {
    try {
      setRefreshing(true);
      const res = await getPendingApprovals();
      if (res?.success && Array.isArray(res.applications)) {
        setApplications(res.applications);
        if (showNotice) {
          toast.success("Approval queue refreshed.", "Updated");
        }
      }
    } catch (err) {
      console.error("Failed to load approval applications:", err);
      toast.error("Could not fetch approval requests.", "Error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchApplications(false);

    const socket = getSocket();
    if (socket) {
      const handleNewApp = (data) => {
        fetchApplications(false);
        toast.info(
          `New application received: ${data?.name || "Member"} (${data?.applicationId || "Application"})`,
          "New Applicant"
        );
      };

      const handleUpdate = () => {
        fetchApplications(false);
      };

      socket.on("new-approval-application", handleNewApp);
      socket.on("approval-status-updated", handleUpdate);

      return () => {
        socket.off("new-approval-application", handleNewApp);
        socket.off("approval-status-updated", handleUpdate);
      };
    }
  }, []);

  // ─── CRUD Handlers ─────────────────────────────────────────────────────────

  // 1. CREATE Applicant
  const handleCreateApplicant = async (e) => {
    e.preventDefault();
    if (!createForm.name.trim() || !createForm.email.trim()) {
      toast.error("Please enter applicant name and valid email.", "Validation Error");
      return;
    }
    try {
      setActionLoading(true);
      const res = await createApplicant(createForm);
      if (res?.success) {
        toast.success(res.message || "Applicant created successfully.", "Applicant Added");
        setCreateModalOpen(false);
        setCreateForm({
          name: "",
          email: "",
          username: "",
          password: "",
          phoneNumber: "",
          entityName: "",
          industrySector: "Technology & Software",
          taxId: "",
          operationalOverview: "",
          role: "user",
          approvalStatus: "under_review",
          reviewNotes: "",
        });
        fetchApplications(false);
      }
    } catch (err) {
      console.error("Create applicant error:", err);
      toast.error(err.response?.data?.message || "Failed to create applicant.", "Create Error");
    } finally {
      setActionLoading(false);
    }
  };

  // 2. OPEN EDIT Modal
  const openEditModal = (app) => {
    const form = app.verificationForm || {};
    setEditModalApp(app);
    setEditForm({
      name: app.name || "",
      username: app.username || "",
      phoneNumber: app.phoneNumber || "",
      role: app.role || "user",
      approvalStatus: app.approvalStatus || "under_review",
      entityName: form.entityName || app.organization || "",
      industrySector: form.industrySector || "Technology & Software",
      taxId: form.taxId || "",
      yearsExperience: form.yearsExperience || "1+",
      websiteUrl: form.websiteUrl || "",
      officeAddress: form.officeAddress || "",
      operationalOverview: form.operationalOverview || "",
      reviewNotes: form.reviewNotes || "",
    });
  };

  // 3. UPDATE Application
  const handleUpdateApplicant = async (e) => {
    e.preventDefault();
    if (!editModalApp?._id && !editModalApp?.id) return;
    const userId = editModalApp._id || editModalApp.id;

    try {
      setActionLoading(true);
      const payload = {
        name: editForm.name,
        username: editForm.username,
        phoneNumber: editForm.phoneNumber,
        role: editForm.role,
        approvalStatus: editForm.approvalStatus,
        organization: editForm.entityName,
        verificationForm: {
          entityName: editForm.entityName,
          industrySector: editForm.industrySector,
          taxId: editForm.taxId,
          yearsExperience: editForm.yearsExperience,
          websiteUrl: editForm.websiteUrl,
          officeAddress: editForm.officeAddress,
          operationalOverview: editForm.operationalOverview,
          reviewNotes: editForm.reviewNotes,
        },
        reviewNotes: editForm.reviewNotes,
      };

      const res = await updateApplication(userId, payload);
      if (res?.success) {
        toast.success("Application details updated successfully.", "Saved");
        setEditModalApp(null);
        fetchApplications(false);
        if (inspectApp && (inspectApp._id === userId || inspectApp.id === userId)) {
          setInspectApp((prev) => ({ ...prev, ...res.application }));
        }
      }
    } catch (err) {
      console.error("Update application error:", err);
      toast.error(err.response?.data?.message || "Failed to update application.", "Update Error");
    } finally {
      setActionLoading(false);
    }
  };

  // 4. DELETE Application
  const handleDeleteApplicant = async () => {
    if (!deleteModalApp?._id && !deleteModalApp?.id) return;
    const userId = deleteModalApp._id || deleteModalApp.id;

    try {
      setActionLoading(true);
      const res = await deleteApplication(userId);
      if (res?.success) {
        toast.success(res.message || "Application deleted successfully.", "Deleted");
        setDeleteModalApp(null);
        setSelectedIds((prev) => prev.filter((id) => id !== userId));
        if (inspectApp && (inspectApp._id === userId || inspectApp.id === userId)) {
          setInspectApp(null);
        }
        fetchApplications(false);
      }
    } catch (err) {
      console.error("Delete application error:", err);
      toast.error(err.response?.data?.message || "Failed to delete application.", "Delete Error");
    } finally {
      setActionLoading(false);
    }
  };

  // 5. REVIEW Action (Approve / Reject / Request Changes)
  const handleReviewAction = async (targetUser, action, notes = "") => {
    if (!targetUser?._id && !targetUser?.id) return;
    const userId = targetUser._id || targetUser.id;
    try {
      setActionLoading(true);
      const res = await reviewApplication(userId, action, notes);
      if (res?.success) {
        setApplications((prev) =>
          prev.map((app) => (app._id === userId || app.id === userId ? { ...app, ...res.user } : app))
        );
        if (inspectApp && (inspectApp._id === userId || inspectApp.id === userId)) {
          setInspectApp((prev) => ({ ...prev, ...res.user }));
        }

        const actionLabels = {
          approve: "Application approved! Ecosystem access granted.",
          reject: "Application rejected.",
          request_changes: "Revisions requested from applicant.",
        };
        toast.success(actionLabels[action] || `Status updated to ${action}.`, "Status Updated");
        setRejectModalApp(null);
        setRejectReason("");
      }
    } catch (err) {
      console.error("Review action error:", err);
      toast.error(err.response?.data?.message || "Failed to update review status.", "Review Error");
    } finally {
      setActionLoading(false);
    }
  };

  // 6. BULK Actions
  const handleBulkAction = async (action) => {
    if (selectedIds.length === 0) return;
    try {
      setActionLoading(true);
      const res = await bulkApprovalAction(action, selectedIds);
      if (res?.success) {
        toast.success(res.message || `Bulk ${action} completed successfully.`, "Bulk Action");
        setSelectedIds([]);
        fetchApplications(false);
      }
    } catch (err) {
      console.error("Bulk action error:", err);
      toast.error(err.response?.data?.message || "Failed to execute bulk action.", "Bulk Action Error");
    } finally {
      setActionLoading(false);
    }
  };

  // Selection helpers
  const toggleSelectAll = () => {
    if (selectedIds.length === filteredApps.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApps.map((a) => a._id || a.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // KPI Calculations
  const totalCount = applications.length;
  const pendingCount = applications.filter(
    (a) => a.approvalStatus === "under_review" || a.approvalStatus === "pending_form"
  ).length;
  const approvedCount = applications.filter((a) => a.approvalStatus === "approved").length;
  const rejectedCount = applications.filter(
    (a) => a.approvalStatus === "rejected" || a.approvalStatus === "changes_requested"
  ).length;

  // Filter & Search Logic
  const filteredApps = applications.filter((app) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      (app.name && app.name.toLowerCase().includes(query)) ||
      (app.username && app.username.toLowerCase().includes(query)) ||
      (app.email && app.email.toLowerCase().includes(query)) ||
      (app.applicationId && app.applicationId.toLowerCase().includes(query)) ||
      (app.organization && app.organization.toLowerCase().includes(query)) ||
      (app.verificationForm?.entityName && app.verificationForm.entityName.toLowerCase().includes(query)) ||
      (app.verificationForm?.industrySector && app.verificationForm.industrySector.toLowerCase().includes(query));

    if (!matchesSearch) return false;

    if (statusFilter === "pending") {
      return app.approvalStatus === "under_review" || app.approvalStatus === "pending_form";
    }
    if (statusFilter === "approved") {
      return app.approvalStatus === "approved";
    }
    if (statusFilter === "rejected") {
      return app.approvalStatus === "rejected";
    }
    if (statusFilter === "changes_requested") {
      return app.approvalStatus === "changes_requested";
    }
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return <span className="status-pill status-approved">✓ Approved</span>;
      case "under_review":
        return <span className="status-pill status-under-review">⏳ Under Review</span>;
      case "pending_form":
        return <span className="status-pill status-pending">📝 Pending Form</span>;
      case "changes_requested":
        return <span className="status-pill status-changes">⚠️ Changes Requested</span>;
      case "rejected":
        return <span className="status-pill status-rejected">✕ Rejected</span>;
      default:
        return <span className="status-pill status-pending">Pending</span>;
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return "Recently";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recently";
    }
  };

  const getDocUrl = (rawPath) => {
    if (!rawPath) return "";
    if (rawPath.startsWith("http://") || rawPath.startsWith("https://")) return rawPath;
    const origin = getActiveServerOrigin();
    return `${origin}${rawPath.startsWith("/") ? "" : "/"}${rawPath}`;
  };

  return (
    <div className="approval-hub-container">
      {/* ── Top Header ── */}
      <header className="approval-hub-header">
        <div className="hub-title-box">
          <div className="hub-title-row">
            <h1>Approval Hub</h1>
            {pendingCount > 0 ? (
              <span className="pending-badge-pulsing">{pendingCount} Pending</span>
            ) : (
              <span className="queue-all-cleared-badge">✓ All Cleared</span>
            )}
          </div>
          <p>
            Enterprise onboarding station: inspect verification proofs, edit applicant profiles, manage access approvals, and track audit trails.
          </p>
        </div>

        <div className="hub-header-actions">
          {/* + Add Applicant Button */}
          <button
            type="button"
            className="btn-add-applicant"
            onClick={() => setCreateModalOpen(true)}
          >
            <span className="plus-icon">+</span>
            <span>New Applicant</span>
          </button>

          {/* View Mode Switcher */}
          <div className="view-mode-toggle" title="Switch layout">
            <button
              type="button"
              className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Cards Grid View"
            >
              ⊞ Grid
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              title="Compact Table View"
            >
              ☰ Table
            </button>
          </div>

          {/* Refresh Queue */}
          <button
            type="button"
            className="btn-hub-refresh"
            onClick={() => fetchApplications(true)}
            disabled={refreshing}
            title="Refresh Queue"
          >
            <span className={`refresh-icon ${refreshing ? "spinning" : ""}`}>🔄</span>
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>
      </header>

      {/* ── KPI Cards Row ── */}
      <div className="approval-kpi-grid">
        <div
          className={`kpi-card ${statusFilter === "all" ? "active-kpi" : ""}`}
          onClick={() => setStatusFilter("all")}
        >
          <div className="kpi-icon icon-total">📋</div>
          <div className="kpi-info">
            <span className="kpi-label">Total Requests</span>
            <strong className="kpi-value">{totalCount}</strong>
          </div>
        </div>

        <div
          className={`kpi-card ${statusFilter === "pending" ? "active-kpi" : ""}`}
          onClick={() => setStatusFilter("pending")}
        >
          <div className="kpi-icon icon-pending">⏳</div>
          <div className="kpi-info">
            <span className="kpi-label">Pending / In Review</span>
            <strong className="kpi-value">{pendingCount}</strong>
          </div>
        </div>

        <div
          className={`kpi-card ${statusFilter === "approved" ? "active-kpi" : ""}`}
          onClick={() => setStatusFilter("approved")}
        >
          <div className="kpi-icon icon-approved">✅</div>
          <div className="kpi-info">
            <span className="kpi-label">Approved Access</span>
            <strong className="kpi-value">{approvedCount}</strong>
          </div>
        </div>

        <div
          className={`kpi-card ${statusFilter === "rejected" ? "active-kpi" : ""}`}
          onClick={() => setStatusFilter("rejected")}
        >
          <div className="kpi-icon icon-rejected">❌</div>
          <div className="kpi-info">
            <span className="kpi-label">Rejected / Need Revision</span>
            <strong className="kpi-value">{rejectedCount}</strong>
          </div>
        </div>
      </div>

      {/* ── Toolbar: Search, Filters & Bulk Actions ── */}
      <div className="hub-toolbar-wrap">
        <div className="hub-toolbar">
          <div className="hub-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by name, @username, email, ID, organization, or sector..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" className="btn-clear-search" onClick={() => setSearch("")}>
                ✕
              </button>
            )}
          </div>

          <div className="hub-filter-tabs">
            <button
              type="button"
              className={`filter-tab ${statusFilter === "all" ? "active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              className={`filter-tab ${statusFilter === "pending" ? "active" : ""}`}
              onClick={() => setStatusFilter("pending")}
            >
              Pending ({pendingCount})
            </button>
            <button
              type="button"
              className={`filter-tab ${statusFilter === "approved" ? "active" : ""}`}
              onClick={() => setStatusFilter("approved")}
            >
              Approved ({approvedCount})
            </button>
            <button
              type="button"
              className={`filter-tab ${statusFilter === "rejected" ? "active" : ""}`}
              onClick={() => setStatusFilter("rejected")}
            >
              Rejected ({rejectedCount})
            </button>
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="bulk-actions-bar">
            <div className="bulk-selection-info">
              <input
                type="checkbox"
                checked={selectedIds.length === filteredApps.length && filteredApps.length > 0}
                onChange={toggleSelectAll}
                className="hub-checkbox"
              />
              <strong>{selectedIds.length}</strong> applicant(s) selected
            </div>
            <div className="bulk-btn-group">
              <button
                type="button"
                className="btn-bulk btn-bulk-approve"
                disabled={actionLoading}
                onClick={() => handleBulkAction("approve")}
              >
                ✓ Bulk Approve
              </button>
              <button
                type="button"
                className="btn-bulk btn-bulk-reject"
                disabled={actionLoading}
                onClick={() => handleBulkAction("reject")}
              >
                ✕ Bulk Reject
              </button>
              <button
                type="button"
                className="btn-bulk btn-bulk-delete"
                disabled={actionLoading}
                onClick={() => handleBulkAction("delete")}
              >
                🗑️ Bulk Delete
              </button>
              <button
                type="button"
                className="btn-bulk-cancel"
                onClick={() => setSelectedIds([])}
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Main Content: Grid vs Table ── */}
      {loading ? (
        <div className="hub-loading-state">
          <div className="hub-spinner"></div>
          <p>Loading approval applications...</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="hub-empty-state">
          <div className="empty-icon">📭</div>
          <h3>No applications found</h3>
          <p>
            {search
              ? "No requests matching your search query."
              : statusFilter !== "all"
              ? `No requests currently under "${statusFilter.replace("_", " ")}" status.`
              : "All user applications have been processed."}
          </p>
          <button
            type="button"
            className="btn-empty-add"
            onClick={() => setCreateModalOpen(true)}
          >
            + Create First Applicant
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* ═════════════ CARDS GRID VIEW ═════════════ */
        <div className="applicant-cards-grid">
          {filteredApps.map((app) => {
            const form = app.verificationForm || {};
            const isApproved = app.approvalStatus === "approved";
            const isRejected = app.approvalStatus === "rejected";
            const appId = app._id || app.id;
            const isSelected = selectedIds.includes(appId);

            return (
              <div
                key={appId}
                className={`applicant-card ${app.approvalStatus} ${isSelected ? "card-selected" : ""}`}
              >
                {/* Card Top Bar */}
                <div className="card-top-bar">
                  <div className="card-top-left">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectOne(appId)}
                      className="hub-checkbox"
                      title="Select applicant"
                    />
                    <span className="app-id-badge">{app.applicationId || "APP-PENDING"}</span>
                  </div>
                  <div className="card-top-right">
                    {getStatusBadge(app.approvalStatus)}
                    <button
                      type="button"
                      className="btn-card-quick-del"
                      title="Delete application"
                      onClick={() => setDeleteModalApp(app)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Profile Header */}
                <div className="applicant-profile-row">
                  <div className="applicant-avatar">
                    {app.avatar ? (
                      <img src={getDocUrl(app.avatar)} alt={app.name} />
                    ) : (
                      <span>{app.name ? app.name.slice(0, 2).toUpperCase() : "U"}</span>
                    )}
                  </div>
                  <div className="applicant-meta">
                    <div className="applicant-name-row">
                      <h3 className="applicant-name">{app.name}</h3>
                      <button
                        type="button"
                        className="btn-inline-edit"
                        title="Edit applicant"
                        onClick={() => openEditModal(app)}
                      >
                        ✏️
                      </button>
                    </div>
                    <span className="applicant-username">@{app.username || app.email?.split("@")[0]}</span>
                    <span className="applicant-email">{app.email}</span>
                  </div>
                </div>

                {/* 4-Cell Info Grid */}
                <div className="applicant-info-grid">
                  <div className="info-item">
                    <span className="info-label">ORGANIZATION / ENTITY</span>
                    <strong className="info-value" title={form.entityName || app.organization || "Individual User"}>
                      {form.entityName || app.organization || "Individual User"}
                    </strong>
                  </div>
                  <div className="info-item">
                    <span className="info-label">INDUSTRY SECTOR</span>
                    <strong className="info-value" title={form.industrySector || "General / Tech"}>
                      {form.industrySector || "General / Tech"}
                    </strong>
                  </div>
                  <div className="info-item">
                    <span className="info-label">TAX ID / PAN / GSTIN</span>
                    <strong className="info-value" title={form.taxId || "Not specified"}>
                      {form.taxId || "Not specified"}
                    </strong>
                  </div>
                  <div className="info-item">
                    <span className="info-label">APPLIED ON</span>
                    <strong className="info-value">{formatDate(form.submittedAt || app.createdAt)}</strong>
                  </div>
                </div>

                {/* Verification Proofs */}
                <div className="applicant-docs-row">
                  <span className="docs-title">Verification Proofs:</span>
                  <div className="docs-pills">
                    {form.idDocument ? (
                      <a
                        href={getDocUrl(form.idDocument)}
                        target="_blank"
                        rel="noreferrer"
                        className="doc-pill has-doc"
                      >
                        🪪 Representative ID ↗
                      </a>
                    ) : (
                      <span className="doc-pill missing">🪪 ID Proof: None</span>
                    )}

                    {form.incorporationDoc ? (
                      <a
                        href={getDocUrl(form.incorporationDoc)}
                        target="_blank"
                        rel="noreferrer"
                        className="doc-pill has-doc"
                      >
                        📄 Entity Doc ↗
                      </a>
                    ) : (
                      <span className="doc-pill missing">📄 Entity Doc: None</span>
                    )}
                  </div>
                </div>

                {/* Statement / Purpose Box */}
                {form.operationalOverview && (
                  <div className="applicant-statement">
                    <span className="statement-label">Statement / Purpose:</span>
                    <p>{form.operationalOverview}</p>
                  </div>
                )}

                {/* Bottom Action Row */}
                <div className="applicant-actions-row">
                  <button
                    type="button"
                    className="btn-hub-action btn-inspect"
                    onClick={() => {
                      setInspectApp(app);
                      setInspectNotes(form.reviewNotes || "");
                    }}
                  >
                    🔍 Review Details
                  </button>

                  <button
                    type="button"
                    className="btn-hub-action btn-edit-action"
                    onClick={() => openEditModal(app)}
                    title="Edit applicant information"
                  >
                    ✏️ Edit
                  </button>

                  {!isApproved && (
                    <button
                      type="button"
                      className="btn-hub-action btn-accept"
                      disabled={actionLoading}
                      onClick={() => handleReviewAction(app, "approve", "Approved by Admin.")}
                    >
                      ✓ Accept / Approve
                    </button>
                  )}

                  {!isRejected && (
                    <button
                      type="button"
                      className="btn-hub-action btn-reject"
                      disabled={actionLoading}
                      onClick={() => {
                        setRejectModalApp(app);
                        setRejectReason("");
                      }}
                    >
                      ✕ Reject
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ═════════════ COMPACT TABLE VIEW ═════════════ */
        <div className="hub-table-wrapper">
          <table className="hub-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredApps.length && filteredApps.length > 0}
                    onChange={toggleSelectAll}
                    className="hub-checkbox"
                  />
                </th>
                <th>APPLICANT</th>
                <th>APPLICATION ID</th>
                <th>ORGANIZATION &amp; SECTOR</th>
                <th>TAX ID</th>
                <th>STATUS</th>
                <th>PROOFS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => {
                const form = app.verificationForm || {};
                const isApproved = app.approvalStatus === "approved";
                const isRejected = app.approvalStatus === "rejected";
                const appId = app._id || app.id;
                const isSelected = selectedIds.includes(appId);

                return (
                  <tr key={appId} className={isSelected ? "row-selected" : ""}>
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(appId)}
                        className="hub-checkbox"
                      />
                    </td>
                    <td>
                      <div className="table-user-cell">
                        <div className="table-avatar">
                          {app.name ? app.name.slice(0, 2).toUpperCase() : "U"}
                        </div>
                        <div>
                          <strong>{app.name}</strong>
                          <span className="table-email">{app.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="app-id-badge">{app.applicationId || "APP-PENDING"}</span>
                    </td>
                    <td>
                      <div>
                        <strong>{form.entityName || app.organization || "Individual"}</strong>
                        <span className="table-sub">{form.industrySector || "General / Tech"}</span>
                      </div>
                    </td>
                    <td>
                      <span className="table-tax-id">{form.taxId || "None"}</span>
                    </td>
                    <td>{getStatusBadge(app.approvalStatus)}</td>
                    <td>
                      <div className="table-proofs-cell">
                        {form.idDocument && (
                          <a href={getDocUrl(form.idDocument)} target="_blank" rel="noreferrer" title="ID Proof">
                            🪪 ID
                          </a>
                        )}
                        {form.incorporationDoc && (
                          <a href={getDocUrl(form.incorporationDoc)} target="_blank" rel="noreferrer" title="Entity Proof">
                            📄 Doc
                          </a>
                        )}
                        {!form.idDocument && !form.incorporationDoc && <span className="table-muted">None</span>}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions-cell">
                        <button
                          type="button"
                          className="btn-tbl-action btn-tbl-inspect"
                          title="Review details"
                          onClick={() => {
                            setInspectApp(app);
                            setInspectNotes(form.reviewNotes || "");
                          }}
                        >
                          🔍
                        </button>
                        <button
                          type="button"
                          className="btn-tbl-action btn-tbl-edit"
                          title="Edit applicant"
                          onClick={() => openEditModal(app)}
                        >
                          ✏️
                        </button>
                        {!isApproved && (
                          <button
                            type="button"
                            className="btn-tbl-action btn-tbl-approve"
                            title="Approve"
                            onClick={() => handleReviewAction(app, "approve", "Approved by Admin.")}
                          >
                            ✓
                          </button>
                        )}
                        {!isRejected && (
                          <button
                            type="button"
                            className="btn-tbl-action btn-tbl-reject"
                            title="Reject"
                            onClick={() => {
                              setRejectModalApp(app);
                              setRejectReason("");
                            }}
                          >
                            ✕
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-tbl-action btn-tbl-del"
                          title="Delete application"
                          onClick={() => setDeleteModalApp(app)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
         MODAL 1: + CREATE NEW APPLICANT MODAL
         ═══════════════════════════════════════════════════════════════════════ */}
      {createModalOpen && (
        <div className="hub-modal-overlay" onClick={() => setCreateModalOpen(false)}>
          <div className="hub-dialog-box" onClick={(e) => e.stopPropagation()}>
            <div className="hub-dialog-header">
              <div>
                <h2>New Applicant / Approval Entry</h2>
                <p>Register a new applicant or manual onboarding request in the queue.</p>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setCreateModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateApplicant} className="hub-dialog-form">
              <div className="form-grid-2col">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. rahul@company.com"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Username (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. rahul_s"
                    value={createForm.username}
                    onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 9876543210"
                    value={createForm.phoneNumber}
                    onChange={(e) => setCreateForm({ ...createForm, phoneNumber: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Organization / Entity Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Acme Tech Labs Inc."
                    value={createForm.entityName}
                    onChange={(e) => setCreateForm({ ...createForm, entityName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Industry Sector</label>
                  <select
                    value={createForm.industrySector}
                    onChange={(e) => setCreateForm({ ...createForm, industrySector: e.target.value })}
                  >
                    {INDUSTRY_SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Tax ID / GSTIN / Reg #</label>
                  <input
                    type="text"
                    placeholder="e.g. 07AAAAA0000A1Z5"
                    value={createForm.taxId}
                    onChange={(e) => setCreateForm({ ...createForm, taxId: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Initial Approval Status</label>
                  <select
                    value={createForm.approvalStatus}
                    onChange={(e) => setCreateForm({ ...createForm, approvalStatus: e.target.value })}
                  >
                    <option value="under_review">⏳ Under Review</option>
                    <option value="approved">✓ Approved Access</option>
                    <option value="pending_form">📝 Pending Form</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Operational Overview / Purpose Statement</label>
                <textarea
                  rows={2}
                  placeholder="Explain the applicant's purpose or operational focus..."
                  value={createForm.operationalOverview}
                  onChange={(e) => setCreateForm({ ...createForm, operationalOverview: e.target.value })}
                />
              </div>

              <div className="hub-dialog-footer">
                <button
                  type="button"
                  className="btn-dialog-cancel"
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-dialog-submit"
                  disabled={actionLoading}
                >
                  {actionLoading ? "Creating Applicant..." : "+ Add to Approval Queue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
         MODAL 2: ✏️ EDIT APPLICATION MODAL
         ═══════════════════════════════════════════════════════════════════════ */}
      {editModalApp && (
        <div className="hub-modal-overlay" onClick={() => setEditModalApp(null)}>
          <div className="hub-dialog-box" onClick={(e) => e.stopPropagation()}>
            <div className="hub-dialog-header">
              <div>
                <h2>Edit Application Details</h2>
                <p>
                  Modifying applicant record for <strong>{editModalApp.name}</strong> ({editModalApp.applicationId || "Application"})
                </p>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setEditModalApp(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateApplicant} className="hub-dialog-form">
              <div className="form-grid-2col">
                <div className="form-group">
                  <label>Applicant Full Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    value={editForm.phoneNumber}
                    onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Assigned Role</label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  >
                    <option value="user">Member (Standard User)</option>
                    <option value="manager">Manager</option>
                    <option value="viewer">Viewer (Read-Only)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Approval Status</label>
                  <select
                    value={editForm.approvalStatus}
                    onChange={(e) => setEditForm({ ...editForm, approvalStatus: e.target.value })}
                  >
                    <option value="under_review">⏳ Under Review</option>
                    <option value="approved">✓ Approved</option>
                    <option value="pending_form">📝 Pending Form</option>
                    <option value="changes_requested">⚠️ Changes Requested</option>
                    <option value="rejected">✕ Rejected</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Organization / Entity Name</label>
                  <input
                    type="text"
                    value={editForm.entityName}
                    onChange={(e) => setEditForm({ ...editForm, entityName: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Industry Sector</label>
                  <select
                    value={editForm.industrySector}
                    onChange={(e) => setEditForm({ ...editForm, industrySector: e.target.value })}
                  >
                    {INDUSTRY_SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Tax ID / GSTIN / Reg #</label>
                  <input
                    type="text"
                    value={editForm.taxId}
                    onChange={(e) => setEditForm({ ...editForm, taxId: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Website URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={editForm.websiteUrl}
                    onChange={(e) => setEditForm({ ...editForm, websiteUrl: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Years in Operation</label>
                  <input
                    type="text"
                    placeholder="e.g. 3+"
                    value={editForm.yearsExperience}
                    onChange={(e) => setEditForm({ ...editForm, yearsExperience: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Operational Overview / Purpose</label>
                <textarea
                  rows={2}
                  value={editForm.operationalOverview}
                  onChange={(e) => setEditForm({ ...editForm, operationalOverview: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Admin Review Notes / Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Notes visible internally and during audit..."
                  value={editForm.reviewNotes}
                  onChange={(e) => setEditForm({ ...editForm, reviewNotes: e.target.value })}
                />
              </div>

              <div className="hub-dialog-footer">
                <button
                  type="button"
                  className="btn-dialog-cancel"
                  onClick={() => setEditModalApp(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-dialog-submit"
                  disabled={actionLoading}
                >
                  {actionLoading ? "Saving Changes..." : "💾 Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
         MODAL 3: 🔍 INSPECT / REVIEW DETAILS MODAL DRAWER
         ═══════════════════════════════════════════════════════════════════════ */}
      {inspectApp && (
        <div className="hub-modal-overlay" onClick={() => setInspectApp(null)}>
          <div className="hub-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="hub-modal-header">
              <div>
                <h2>Application Details</h2>
                <span className="modal-app-id">{inspectApp.applicationId || "Application"}</span>
              </div>
              <div className="modal-header-actions">
                <button
                  type="button"
                  className="btn-modal-edit"
                  onClick={() => openEditModal(inspectApp)}
                >
                  ✏️ Edit
                </button>
                <button
                  type="button"
                  className="btn-close-modal"
                  onClick={() => setInspectApp(null)}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="hub-modal-body">
              <div className="modal-applicant-summary">
                <div className="modal-avatar">
                  {inspectApp.avatar ? (
                    <img src={getDocUrl(inspectApp.avatar)} alt={inspectApp.name} />
                  ) : (
                    <span>{inspectApp.name ? inspectApp.name.slice(0, 2).toUpperCase() : "U"}</span>
                  )}
                </div>
                <div className="modal-user-info">
                  <h3>{inspectApp.name}</h3>
                  <p>@{inspectApp.username || inspectApp.email?.split("@")[0]}</p>
                  <p className="modal-email">{inspectApp.email}</p>
                  {inspectApp.phoneNumber && <p className="modal-phone">📞 {inspectApp.phoneNumber}</p>}
                </div>
                <div className="modal-status-badge">{getStatusBadge(inspectApp.approvalStatus)}</div>
              </div>

              <div className="modal-section">
                <h4>Organization &amp; Verification Data</h4>
                <div className="modal-details-grid">
                  <div className="modal-detail-box">
                    <span>Entity / Business Name</span>
                    <strong>{inspectApp.verificationForm?.entityName || inspectApp.organization || "Individual"}</strong>
                  </div>
                  <div className="modal-detail-box">
                    <span>Tax ID / Registration #</span>
                    <strong>{inspectApp.verificationForm?.taxId || "Not provided"}</strong>
                  </div>
                  <div className="modal-detail-box">
                    <span>Industry Sector</span>
                    <strong>{inspectApp.verificationForm?.industrySector || "Not provided"}</strong>
                  </div>
                  <div className="modal-detail-box">
                    <span>Years in Operation</span>
                    <strong>{inspectApp.verificationForm?.yearsExperience || "1"} Year(s)</strong>
                  </div>
                  <div className="modal-detail-box">
                    <span>Website URL</span>
                    <strong>
                      {inspectApp.verificationForm?.websiteUrl ? (
                        <a href={inspectApp.verificationForm.websiteUrl} target="_blank" rel="noreferrer">
                          {inspectApp.verificationForm.websiteUrl} ↗
                        </a>
                      ) : (
                        "None"
                      )}
                    </strong>
                  </div>
                  <div className="modal-detail-box">
                    <span>Office Address</span>
                    <strong>{inspectApp.verificationForm?.officeAddress || "Not provided"}</strong>
                  </div>
                </div>
              </div>

              {inspectApp.verificationForm?.operationalOverview && (
                <div className="modal-section">
                  <h4>Operational Overview / Purpose</h4>
                  <div className="modal-overview-box">
                    <p>{inspectApp.verificationForm.operationalOverview}</p>
                  </div>
                </div>
              )}

              <div className="modal-section">
                <h4>Submitted Document Attachments</h4>
                <div className="modal-docs-grid">
                  <div className="modal-doc-card">
                    <div className="doc-icon">🪪</div>
                    <div className="doc-info">
                      <strong>Representative ID Document</strong>
                      <span>{inspectApp.verificationForm?.idDocumentName || "Government ID / Passport / Driving License"}</span>
                    </div>
                    {inspectApp.verificationForm?.idDocument ? (
                      <a
                        href={getDocUrl(inspectApp.verificationForm.idDocument)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-view-doc"
                      >
                        Open Proof ↗
                      </a>
                    ) : (
                      <span className="doc-missing-text">Not Uploaded</span>
                    )}
                  </div>

                  <div className="modal-doc-card">
                    <div className="doc-icon">📄</div>
                    <div className="doc-info">
                      <strong>Certificate / Incorporation Proof</strong>
                      <span>{inspectApp.verificationForm?.incorporationDocName || "Registration Certificate / Proof"}</span>
                    </div>
                    {inspectApp.verificationForm?.incorporationDoc ? (
                      <a
                        href={getDocUrl(inspectApp.verificationForm.incorporationDoc)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-view-doc"
                      >
                        Open Proof ↗
                      </a>
                    ) : (
                      <span className="doc-missing-text">Not Uploaded</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Audit Trail */}
              {Array.isArray(inspectApp.auditTrail) && inspectApp.auditTrail.length > 0 && (
                <div className="modal-section">
                  <h4>Activity &amp; Review Audit Trail</h4>
                  <div className="modal-audit-list">
                    {inspectApp.auditTrail.map((item, idx) => (
                      <div key={idx} className="audit-row">
                        <div className="audit-dot"></div>
                        <div className="audit-content">
                          <div className="audit-header">
                            <strong>{item.action?.replace(/_/g, " ")}</strong>
                            <span>{formatDate(item.timestamp)}</span>
                          </div>
                          <p>{item.details}</p>
                          <small>By: {item.performedBy || "System"}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Decision Section */}
              <div className="modal-section decision-section">
                <h4>Decision &amp; Review Feedback</h4>
                <textarea
                  placeholder="Enter optional notes, approval remarks, or revision feedback for the applicant..."
                  value={inspectNotes}
                  onChange={(e) => setInspectNotes(e.target.value)}
                  rows={3}
                />

                <div className="decision-buttons">
                  <button
                    type="button"
                    className="btn-decision btn-approve-full"
                    disabled={actionLoading}
                    onClick={() => handleReviewAction(inspectApp, "approve", inspectNotes)}
                  >
                    ✓ Accept &amp; Grant Access
                  </button>

                  <button
                    type="button"
                    className="btn-decision btn-request-changes"
                    disabled={actionLoading}
                    onClick={() => handleReviewAction(inspectApp, "request_changes", inspectNotes)}
                  >
                    ⚠️ Request Revisions
                  </button>

                  <button
                    type="button"
                    className="btn-decision btn-reject-full"
                    disabled={actionLoading}
                    onClick={() => handleReviewAction(inspectApp, "reject", inspectNotes)}
                  >
                    ✕ Reject Application
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
         MODAL 4: ✕ QUICK REJECT PROMPT MODAL
         ═══════════════════════════════════════════════════════════════════════ */}
      {rejectModalApp && (
        <div className="hub-modal-overlay" onClick={() => setRejectModalApp(null)}>
          <div className="reject-modal-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="reject-modal-close-btn"
              onClick={() => setRejectModalApp(null)}
              title="Close modal"
            >
              ✕
            </button>

            <div className="reject-modal-icon-badge">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.4">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" strokeLinecap="round" />
                <line x1="9" y1="9" x2="15" y2="15" strokeLinecap="round" />
              </svg>
            </div>

            <div className="reject-modal-header-text">
              <h3>Reject Application</h3>
              <p>Are you sure you want to decline verification &amp; ecosystem access for this applicant?</p>
            </div>

            <div className="reject-user-card-pill">
              <div className="reject-user-avatar-small">
                {rejectModalApp.name ? rejectModalApp.name.slice(0, 2).toUpperCase() : "U"}
              </div>
              <div className="reject-user-info-stack">
                <strong className="reject-user-name">{rejectModalApp.name}</strong>
                <span className="reject-user-email">✉ {rejectModalApp.email}</span>
              </div>
              <span className="reject-app-id-tag">
                {rejectModalApp.applicationId || "APP-PENDING"}
              </span>
            </div>

            {/* Quick Preset Rejection Reasons */}
            <div className="reject-preset-block">
              <span className="reject-preset-label">Quick Suggestion Tags:</span>
              <div className="reject-chips-row">
                {[
                  "Incomplete ID proof",
                  "Document blurry/unreadable",
                  "Invalid Tax / Registration ID",
                  "Authorized letterhead required",
                  "Duplicate submission",
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="reject-chip-btn"
                    onClick={() =>
                      setRejectReason((prev) =>
                        prev ? `${prev.trim()}; ${chip}` : chip
                      )
                    }
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="reject-input-group">
              <label htmlFor="reject-reason-input" className="reject-input-label">
                Rejection Feedback &amp; Instructions (Visible to Applicant):
              </label>
              <textarea
                id="reject-reason-input"
                className="reject-custom-textarea"
                placeholder="Specify the reason or instructions for what the applicant needs to correct..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
              />
            </div>

            <div className="reject-modal-actions">
              <button
                type="button"
                className="btn-cancel-modal"
                onClick={() => setRejectModalApp(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-confirm-reject"
                disabled={actionLoading}
                onClick={() => handleReviewAction(rejectModalApp, "reject", rejectReason)}
              >
                {actionLoading ? "Processing Rejection…" : "✕ Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
         MODAL 5: 🗑️ DELETE CONFIRMATION MODAL
         ═══════════════════════════════════════════════════════════════════════ */}
      {deleteModalApp && (
        <div className="hub-modal-overlay" onClick={() => setDeleteModalApp(null)}>
          <div className="delete-modal-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="reject-modal-close-btn"
              onClick={() => setDeleteModalApp(null)}
            >
              ✕
            </button>

            <div className="delete-icon-badge">🗑️</div>
            <div className="reject-modal-header-text">
              <h3>Delete Application</h3>
              <p>
                Are you sure you want to permanently delete the application record for{" "}
                <strong>{deleteModalApp.name}</strong>? This action cannot be undone.
              </p>
            </div>

            <div className="reject-user-card-pill">
              <div className="reject-user-avatar-small">
                {deleteModalApp.name ? deleteModalApp.name.slice(0, 2).toUpperCase() : "U"}
              </div>
              <div className="reject-user-info-stack">
                <strong className="reject-user-name">{deleteModalApp.name}</strong>
                <span className="reject-user-email">{deleteModalApp.email}</span>
              </div>
              <span className="reject-app-id-tag">{deleteModalApp.applicationId || "Application"}</span>
            </div>

            <div className="reject-modal-actions">
              <button
                type="button"
                className="btn-cancel-modal"
                onClick={() => setDeleteModalApp(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-confirm-delete"
                disabled={actionLoading}
                onClick={handleDeleteApplicant}
              >
                {actionLoading ? "Deleting…" : "🗑️ Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
