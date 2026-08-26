import { useCallback, useEffect, useMemo, useState } from "react";
import api, { getActiveServerOrigin } from "../api";
import { useRole } from "../context/RoleContext";
import { useToast } from "../context/ToastContext";
import "./SupportTickets.css";

const CATEGORIES = [
  { value: "bug", label: "Bug / Something is broken" },
  { value: "technical", label: "Technical issue" },
  { value: "account", label: "Account & login" },
  { value: "billing", label: "Billing & subscription" },
  { value: "feature", label: "Feature request" },
  { value: "other", label: "Other" },
];

const PRIORITIES = [
  { value: "low", label: "Low — minor inconvenience" },
  { value: "medium", label: "Medium — affects my work" },
  { value: "high", label: "High — blocking me" },
  { value: "urgent", label: "Urgent — service is unusable" },
];

const STATUSES = [
  { value: "open", label: "Open" },
  { value: "in-progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const EMPTY_FORM = {
  subject: "",
  category: "bug",
  priority: "medium",
  description: "",
};

const categoryLabel = (value) =>
  CATEGORIES.find((entry) => entry.value === value)?.label || "Other";

const statusLabel = (value) =>
  STATUSES.find((entry) => entry.value === value)?.label || "Open";

const formatDateTime = (isoString) => {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const getInitials = (name) =>
  name
    ? name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="7" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export default function SupportTickets({ currentUser }) {
  const { isManager, isAdmin } = useRole();
  const toast = useToast();

  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [scope, setScope] = useState("mine");
  const [statusFilter, setStatusFilter] = useState("all");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_FORM);
  const [attachment, setAttachment] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [detailTicket, setDetailTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [detailError, setDetailError] = useState("");

  const canSeeAllTickets = isManager;
  const activeScope = canSeeAllTickets ? scope : "mine";

  const loadTickets = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const response = await api.get("/tickets", {
        params: activeScope === "all" ? { scope: "all" } : {},
      });
      setTickets(response.data.tickets || []);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (!err.response) {
        setError("Backend server is unreachable. Please check your connection.");
      } else {
        setError(err.response?.data?.message || "Could not load tickets right now.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [activeScope]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Release the object URL created for the attachment preview.
  useEffect(() => {
    if (!attachmentPreview) return undefined;
    return () => URL.revokeObjectURL(attachmentPreview);
  }, [attachmentPreview]);

  const statusCounts = useMemo(() => {
    const counts = { all: tickets.length };
    STATUSES.forEach(({ value }) => {
      counts[value] = tickets.filter((ticket) => ticket.status === value).length;
    });
    return counts;
  }, [tickets]);

  const visibleTickets = useMemo(() => {
    if (statusFilter === "all") return tickets;
    return tickets.filter((ticket) => ticket.status === statusFilter);
  }, [tickets, statusFilter]);

  const resetCreateForm = () => {
    setCreateForm(EMPTY_FORM);
    setAttachment(null);
    setAttachmentPreview("");
    setCreateError("");
  };

  const openCreateModal = () => {
    resetCreateForm();
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setCreateModalOpen(false);
    resetCreateForm();
  };

  const handleAttachmentChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setAttachment(null);
      setAttachmentPreview("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setCreateError("Only image files can be attached.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setCreateError("Attachments must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setCreateError("");
    setAttachment(file);
    setAttachmentPreview(URL.createObjectURL(file));
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    setCreateError("");

    const subject = createForm.subject.trim();
    const description = createForm.description.trim();

    if (subject.length < 5) {
      setCreateError("Subject must be at least 5 characters.");
      return;
    }

    if (description.length < 10) {
      setCreateError("Please describe the issue in at least 10 characters.");
      return;
    }

    try {
      setIsCreating(true);

      const formData = new FormData();
      formData.append("subject", subject);
      formData.append("description", description);
      formData.append("category", createForm.category);
      formData.append("priority", createForm.priority);
      if (attachment) {
        formData.append("attachment", attachment);
      }

      const response = await api.post("/tickets", formData);

      if (response.data.success) {
        setTickets((previous) => [response.data.ticket, ...previous]);
        closeCreateModal();
        toast.success(
          `Ticket ${response.data.ticket.ticketNumber} has been raised. Our team will get back to you.`,
          "Ticket submitted"
        );
      }
    } catch (err) {
      setCreateError(err.response?.data?.message || "Failed to raise this ticket.");
    } finally {
      setIsCreating(false);
    }
  };

  const openDetail = async (ticket) => {
    setDetailTicket(ticket);
    setReplyText("");
    setDetailError("");

    // Re-fetch so the reply thread is always current.
    try {
      const response = await api.get(`/tickets/${ticket._id}`);
      if (response.data.success) {
        setDetailTicket(response.data.ticket);
      }
    } catch {
      // Keep showing the list copy of the ticket if the refresh fails.
    }
  };

  const applyTicketUpdate = (updatedTicket) => {
    setDetailTicket(updatedTicket);
    setTickets((previous) =>
      previous.map((ticket) =>
        ticket._id === updatedTicket._id ? updatedTicket : ticket
      )
    );
  };

  const handleReplySubmit = async (event) => {
    event.preventDefault();
    if (!detailTicket) return;

    const message = replyText.trim();
    if (!message) {
      setDetailError("Write a reply before sending.");
      return;
    }

    try {
      setIsReplying(true);
      setDetailError("");
      const response = await api.post(`/tickets/${detailTicket._id}/replies`, {
        message,
      });

      if (response.data.success) {
        applyTicketUpdate(response.data.ticket);
        setReplyText("");
      }
    } catch (err) {
      setDetailError(err.response?.data?.message || "Failed to post your reply.");
    } finally {
      setIsReplying(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!detailTicket || nextStatus === detailTicket.status) return;

    try {
      setIsUpdatingStatus(true);
      setDetailError("");
      const response = await api.patch(`/tickets/${detailTicket._id}/status`, {
        status: nextStatus,
      });

      if (response.data.success) {
        applyTicketUpdate(response.data.ticket);
        toast.success(`Ticket marked as ${statusLabel(nextStatus)}.`, "Status updated");
      }
    } catch (err) {
      setDetailError(err.response?.data?.message || "Failed to update the status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDelete = async (ticket) => {
    const confirmed = await toast.confirm({
      title: "Delete ticket",
      message: `Delete ticket ${ticket.ticketNumber}? This cannot be undone.`,
      confirmText: "Delete",
      isDanger: true,
    });

    if (!confirmed) return;

    try {
      const response = await api.delete(`/tickets/${ticket._id}`);
      if (response.data.success) {
        setTickets((previous) =>
          previous.filter((entry) => entry._id !== ticket._id)
        );
        if (detailTicket?._id === ticket._id) {
          setDetailTicket(null);
        }
        toast.success("Ticket deleted.", "Removed");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to delete this ticket.",
        "Delete failed"
      );
    }
  };

  const isOwnTicket = (ticket) => {
    const reporterId = ticket.raisedBy?._id || ticket.raisedBy;
    return (
      String(reporterId) === String(currentUser?.id) ||
      String(reporterId) === String(currentUser?._id) ||
      ticket.raisedBy?.email === currentUser?.email
    );
  };

  const canDelete = (ticket) =>
    isAdmin || (isOwnTicket(ticket) && ticket.status === "open");

  const raiseButton = (className) => (
    <button type="button" className={className} onClick={openCreateModal}>
      <PlusIcon />
      Raise a Ticket
    </button>
  );

  return (
    <section className="tickets-page">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <header className="tickets-heading">
        <div className="tickets-title-group">
          <h2>Support Tickets</h2>
          <p className="tickets-subcount">
            {visibleTickets.length} {visibleTickets.length === 1 ? "ticket" : "tickets"}
          </p>
        </div>
        {raiseButton("tickets-raise-btn")}
      </header>

      <div className="tickets-divider" />

      {/* ── Scope toggle (staff only) ───────────────────────────────── */}
      {canSeeAllTickets && (
        <div className="tickets-scope-toggle">
          <button
            type="button"
            className={scope === "mine" ? "active" : ""}
            onClick={() => setScope("mine")}
          >
            My Tickets
          </button>
          <button
            type="button"
            className={scope === "all" ? "active" : ""}
            onClick={() => setScope("all")}
          >
            All Tickets
          </button>
        </div>
      )}

      {/* ── Status filters ──────────────────────────────────────────── */}
      <div className="tickets-filters">
        <button
          type="button"
          className={`ticket-filter-pill ${statusFilter === "all" ? "active" : ""}`}
          onClick={() => setStatusFilter("all")}
        >
          All <span className="ticket-filter-count">{statusCounts.all}</span>
        </button>
        {STATUSES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={`ticket-filter-pill ${statusFilter === value ? "active" : ""}`}
            onClick={() => setStatusFilter(value)}
          >
            {label} <span className="ticket-filter-count">{statusCounts[value]}</span>
          </button>
        ))}
      </div>

      {/* ── Error ───────────────────────────────────────────────────── */}
      {error && (
        <div className="tickets-state error">
          <p>{error}</p>
          <button type="button" onClick={loadTickets}>
            Try again
          </button>
        </div>
      )}

      {/* ── Loading ─────────────────────────────────────────────────── */}
      {!error && isLoading && (
        <div className="tickets-state">
          <div className="tickets-loader" />
          <p>Loading your support tickets...</p>
        </div>
      )}

      {/* ── Empty ───────────────────────────────────────────────────── */}
      {!error && !isLoading && visibleTickets.length === 0 && (
        <div className="tickets-empty-panel">
          <div className="tickets-empty-icon" aria-hidden="true">
            <AlertIcon />
          </div>
          <h3>No Support Tickets Found</h3>
          <p>
            {statusFilter === "all"
              ? "Raise a ticket if you need assistance with a bug, a technical problem, your account, billing, or anything else."
              : `You have no ${statusLabel(statusFilter).toLowerCase()} tickets right now.`}
          </p>
          {raiseButton("tickets-empty-btn")}
        </div>
      )}

      {/* ── Ticket list ─────────────────────────────────────────────── */}
      {!error && !isLoading && visibleTickets.length > 0 && (
        <div className="tickets-grid">
          {visibleTickets.map((ticket) => (
            <article
              className="ticket-card"
              key={ticket._id}
              role="button"
              tabIndex={0}
              onClick={() => openDetail(ticket)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openDetail(ticket);
                }
              }}
            >
              <div className="ticket-card-top">
                <div className="ticket-card-headline">
                  <span className="ticket-number">{ticket.ticketNumber}</span>
                  <h3>{ticket.subject}</h3>
                </div>
                <span className={`ticket-status-badge ${ticket.status}`}>
                  {statusLabel(ticket.status)}
                </span>
              </div>

              <p className="ticket-card-description">{ticket.description}</p>

              <div className="ticket-card-meta">
                <span className={`ticket-category-badge ${ticket.category}`}>
                  {categoryLabel(ticket.category)}
                </span>
                <span className={`ticket-priority-badge ${ticket.priority}`}>
                  {ticket.priority}
                </span>
                {ticket.attachmentUrl && (
                  <span className="ticket-attachment-flag">📎 Screenshot</span>
                )}
                {ticket.replies?.length > 0 && (
                  <span className="ticket-reply-flag">
                    💬 {ticket.replies.length}
                  </span>
                )}
              </div>

              <div className="ticket-card-footer">
                <span className="ticket-reporter">
                  {activeScope === "all" && ticket.raisedBy?.name
                    ? `${ticket.raisedBy.name} · `
                    : ""}
                  {formatDateTime(ticket.createdAt)}
                </span>

                {canDelete(ticket) && (
                  <button
                    type="button"
                    className="ticket-delete-btn"
                    title="Delete ticket"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleDelete(ticket);
                    }}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ── CREATE TICKET MODAL ─────────────────────────────────────── */}
      {createModalOpen && (
        <div
          className="ticket-modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeCreateModal();
          }}
        >
          <div className="ticket-modal" role="dialog" aria-modal="true">
            <div className="ticket-modal-header">
              <h3>Raise a Ticket</h3>
              <button
                type="button"
                className="ticket-modal-close"
                onClick={closeCreateModal}
              >
                ✕
              </button>
            </div>

            {createError && <div className="ticket-modal-error">{createError}</div>}

            <form onSubmit={handleCreateSubmit} className="ticket-modal-form">
              <div className="ticket-field">
                <label htmlFor="ticket-subject">Subject *</label>
                <input
                  id="ticket-subject"
                  type="text"
                  required
                  maxLength={120}
                  placeholder="e.g. Messages fail to send on mobile"
                  value={createForm.subject}
                  onChange={(event) =>
                    setCreateForm((previous) => ({
                      ...previous,
                      subject: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="ticket-field-row">
                <div className="ticket-field">
                  <label htmlFor="ticket-category">Issue type *</label>
                  <select
                    id="ticket-category"
                    value={createForm.category}
                    onChange={(event) =>
                      setCreateForm((previous) => ({
                        ...previous,
                        category: event.target.value,
                      }))
                    }
                  >
                    {CATEGORIES.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ticket-field">
                  <label htmlFor="ticket-priority">Priority *</label>
                  <select
                    id="ticket-priority"
                    value={createForm.priority}
                    onChange={(event) =>
                      setCreateForm((previous) => ({
                        ...previous,
                        priority: event.target.value,
                      }))
                    }
                  >
                    {PRIORITIES.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="ticket-field">
                <label htmlFor="ticket-description">Describe the issue *</label>
                <textarea
                  id="ticket-description"
                  required
                  rows={6}
                  maxLength={4000}
                  placeholder="What happened, what you expected, and the steps to reproduce it."
                  value={createForm.description}
                  onChange={(event) =>
                    setCreateForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                />
                <small>{createForm.description.length}/4000 characters</small>
              </div>

              <div className="ticket-field">
                <label htmlFor="ticket-attachment">Screenshot (optional)</label>
                <input
                  id="ticket-attachment"
                  type="file"
                  accept="image/*"
                  onChange={handleAttachmentChange}
                />
                <small>Images only, up to 5 MB.</small>

                {attachmentPreview && (
                  <div className="ticket-attachment-preview">
                    <img src={attachmentPreview} alt="Attachment preview" />
                    <button
                      type="button"
                      onClick={() => {
                        setAttachment(null);
                        setAttachmentPreview("");
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="ticket-modal-actions">
                <button
                  type="button"
                  className="ticket-btn-secondary"
                  onClick={closeCreateModal}
                  disabled={isCreating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ticket-btn-primary"
                  disabled={isCreating}
                >
                  {isCreating ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── TICKET DETAIL MODAL ─────────────────────────────────────── */}
      {detailTicket && (
        <div
          className="ticket-modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) setDetailTicket(null);
          }}
        >
          <div className="ticket-modal ticket-modal-wide" role="dialog" aria-modal="true">
            <div className="ticket-modal-header">
              <div>
                <span className="ticket-number">{detailTicket.ticketNumber}</span>
                <h3>{detailTicket.subject}</h3>
              </div>
              <button
                type="button"
                className="ticket-modal-close"
                onClick={() => setDetailTicket(null)}
              >
                ✕
              </button>
            </div>

            {detailError && <div className="ticket-modal-error">{detailError}</div>}

            <div className="ticket-detail-meta">
              <span className={`ticket-status-badge ${detailTicket.status}`}>
                {statusLabel(detailTicket.status)}
              </span>
              <span className={`ticket-category-badge ${detailTicket.category}`}>
                {categoryLabel(detailTicket.category)}
              </span>
              <span className={`ticket-priority-badge ${detailTicket.priority}`}>
                {detailTicket.priority}
              </span>
              <span className="ticket-detail-date">
                Raised {formatDateTime(detailTicket.createdAt)}
                {detailTicket.raisedBy?.name ? ` by ${detailTicket.raisedBy.name}` : ""}
              </span>
            </div>

            {isManager && (
              <div className="ticket-status-control">
                <label htmlFor="ticket-status-select">Update status</label>
                <select
                  id="ticket-status-select"
                  value={detailTicket.status}
                  disabled={isUpdatingStatus}
                  onChange={(event) => handleStatusChange(event.target.value)}
                >
                  {STATUSES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="ticket-detail-body">
              <p>{detailTicket.description}</p>
            </div>

            {detailTicket.attachmentUrl && (
              <a
                className="ticket-detail-attachment"
                href={`${getActiveServerOrigin()}${detailTicket.attachmentUrl}`}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={`${getActiveServerOrigin()}${detailTicket.attachmentUrl}`}
                  alt="Ticket attachment"
                />
              </a>
            )}

            {/* Reply thread */}
            <div className="ticket-thread">
              <h4>
                Conversation
                {detailTicket.replies?.length > 0 && ` (${detailTicket.replies.length})`}
              </h4>

              {(!detailTicket.replies || detailTicket.replies.length === 0) && (
                <p className="ticket-thread-empty">
                  No replies yet. Our support team will respond here.
                </p>
              )}

              {detailTicket.replies?.map((reply) => (
                <div
                  key={reply._id || reply.createdAt}
                  className={`ticket-reply ${reply.isStaff ? "is-staff" : ""}`}
                >
                  <div className="ticket-reply-avatar">
                    {getInitials(reply.authorName)}
                  </div>
                  <div className="ticket-reply-body">
                    <div className="ticket-reply-head">
                      <strong>{reply.authorName || "Member"}</strong>
                      {reply.isStaff && <span className="ticket-staff-pill">Support</span>}
                      <span className="ticket-reply-date">
                        {formatDateTime(reply.createdAt)}
                      </span>
                    </div>
                    <p>{reply.message}</p>
                  </div>
                </div>
              ))}
            </div>

            {detailTicket.status !== "closed" ? (
              <form className="ticket-reply-form" onSubmit={handleReplySubmit}>
                <textarea
                  rows={3}
                  maxLength={2000}
                  placeholder="Add a reply..."
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                />
                <button
                  type="submit"
                  className="ticket-btn-primary"
                  disabled={isReplying}
                >
                  {isReplying ? "Sending..." : "Send Reply"}
                </button>
              </form>
            ) : (
              <p className="ticket-closed-note">
                This ticket is closed. Raise a new ticket if you still need help.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
