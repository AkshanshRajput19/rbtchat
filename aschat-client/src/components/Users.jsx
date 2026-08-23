import { useCallback, useEffect, useState } from "react";
import api, { getActiveServerOrigin } from "../api";
import { useRole } from "../context/RoleContext";
import "./Users.css";

const ROLES = ["user", "manager", "admin", "viewer"];

export default function Users({ currentUser }) {
  const { isAdmin } = useRole();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  // Modal States
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalUser, setEditModalUser] = useState(null);
  const [deleteModalUser, setDeleteModalUser] = useState(null);

  // Form States for Create
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    phoneNumber: "",
  });
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Form States for Edit
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "user",
    phoneNumber: "",
    password: "",
  });
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete State
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  const loadUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const response = await api.get("/users/admin");
      setUsers(response.data.users || []);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (!err.response) {
        setError("Backend server is unreachable. Please check connection.");
      } else {
        setError(err.response?.data?.message || "Could not load users right now.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Handle Create User
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError("");

    if (!createForm.name.trim() || createForm.name.length < 3) {
      setCreateError("Name must be at least 3 characters.");
      return;
    }
    if (!createForm.email.trim()) {
      setCreateError("Please enter a valid email address.");
      return;
    }
    if (!createForm.password || createForm.password.length < 6) {
      setCreateError("Password must be at least 6 characters.");
      return;
    }

    try {
      setIsCreating(true);
      const res = await api.post("/users/admin", createForm);
      if (res.data.success) {
        setUsers((prev) => [res.data.user, ...prev]);
        setCreateModalOpen(false);
        setCreateForm({ name: "", email: "", password: "", role: "user", phoneNumber: "" });
        showToast(`User "${res.data.user.name}" created successfully!`);
      }
    } catch (err) {
      setCreateError(err.response?.data?.message || "Failed to create user.");
    } finally {
      setIsCreating(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (user) => {
    setEditModalUser(user);
    setEditForm({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "user",
      phoneNumber: user.phoneNumber || "",
      password: "",
    });
    setEditError("");
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editModalUser) return;
    setEditError("");

    if (!editForm.name.trim() || editForm.name.length < 3) {
      setEditError("Name must be at least 3 characters.");
      return;
    }
    if (!editForm.email.trim()) {
      setEditError("Please enter a valid email address.");
      return;
    }
    if (editForm.password && editForm.password.length < 6) {
      setEditError("New password must be at least 6 characters.");
      return;
    }

    try {
      setIsUpdating(true);
      const payload = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        role: editForm.role,
        phoneNumber: editForm.phoneNumber.trim(),
      };
      if (editForm.password) {
        payload.password = editForm.password;
      }

      const res = await api.put(`/users/admin/${editModalUser._id}`, payload);
      if (res.data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === editModalUser._id ? res.data.user : u))
        );
        setEditModalUser(null);
        showToast(`User "${res.data.user.name}" updated successfully!`);
      }
    } catch (err) {
      setEditError(err.response?.data?.message || "Failed to update user.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deleteModalUser) return;
    setDeleteError("");
    try {
      setIsDeleting(true);
      const res = await api.delete(`/users/admin/${deleteModalUser._id}`);
      if (res.data.success) {
        setUsers((prev) => prev.filter((u) => u._id !== deleteModalUser._id));
        showToast(`User "${deleteModalUser.name}" deleted.`);
        setDeleteModalUser(null);
      }
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered list
  const filteredUsers = users.filter((user) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      (user.phoneNumber && user.phoneNumber.includes(query));
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getInitials = (name) =>
    name
      ? name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : "U";

  const formatDate = (isoString) => {
    if (!isoString) return "Active member";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Active member";
    }
  };

  return (
    <section className="users-page">
      {/* Toast Notification */}
      {toast && (
        <div className="users-toast">
          <span>✨</span>
          <span>{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="users-page-heading">
        <div className="users-title-group">
          <span className="welcome-kicker">MANAGEMENT</span>
          <h2>User Directory & Access</h2>
          <p>Create, update, manage permissions and roles for all workspace members.</p>
        </div>

        <div className="users-header-actions">
          <button
            type="button"
            className="btn-add-user"
            onClick={() => {
              setCreateError("");
              setCreateModalOpen(true);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add New User
          </button>
        </div>
      </div>

      {/* Quick Role Filters */}
      <div className="users-role-filters">
        <button
          type="button"
          className={`role-filter-pill ${roleFilter === "all" ? "active" : ""}`}
          onClick={() => setRoleFilter("all")}
        >
          All Users <span className="role-filter-count">{users.length}</span>
        </button>
        {ROLES.map((r) => {
          const count = users.filter((u) => u.role === r).length;
          return (
            <button
              key={r}
              type="button"
              className={`role-filter-pill ${roleFilter === r ? "active" : ""}`}
              onClick={() => setRoleFilter(r)}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}s{" "}
              <span className="role-filter-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Toolbar: Search, Role Select, Refresh */}
      <div className="users-toolbar">
        <div className="users-search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="users-toolbar-actions">
          <select
            className="users-role-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
          >
            <option value="all">All Roles ({users.length})</option>
            <option value="admin">Admins</option>
            <option value="manager">Managers</option>
            <option value="user">Users</option>
            <option value="viewer">Viewers</option>
          </select>

          <button
            type="button"
            className="btn-refresh"
            onClick={loadUsers}
            disabled={isLoading}
            title="Refresh list"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="users-state error">
          <p>{error}</p>
          <button onClick={loadUsers}>Try again</button>
        </div>
      )}

      {/* Loading state */}
      {!error && isLoading && (
        <div className="users-state">
          <div className="users-loader" />
          <p>Loading registered users...</p>
        </div>
      )}

      {/* Empty state */}
      {!error && !isLoading && filteredUsers.length === 0 && (
        <div className="users-state">
          <p>
            {search || roleFilter !== "all"
              ? "No users match your active search or filters."
              : "No users found. Click '+ Add New User' to create the first user."}
          </p>
        </div>
      )}

      {/* Users Grid */}
      {!error && !isLoading && filteredUsers.length > 0 && (
        <div className="users-crud-grid">
          {filteredUsers.map((user) => {
            const isCurrentUser =
              user._id === currentUser?.id || user.email === currentUser?.email;
            const canManageThisUser = isAdmin || user.role !== "admin";

            return (
              <article className="user-crud-card" key={user._id}>
                <div className="user-card-top">
                  <div className="user-avatar-wrap">
                    {user.avatar ? (
                      <img
                        src={`${getActiveServerOrigin()}/uploads/avatars/${user.avatar}`}
                        alt={user.name}
                        className="user-avatar-img"
                      />
                    ) : (
                      getInitials(user.name)
                    )}
                  </div>

                  <div className="user-card-info">
                    <div className="user-name-row">
                      <h3>{user.name}</h3>
                      {isCurrentUser && <span className="you-pill">You</span>}
                    </div>
                    <p className="user-email-text" title={user.email}>
                      {user.email}
                    </p>
                    <div className="user-meta-pills">
                      <span className={`role-badge ${user.role || "user"}`}>
                        {user.role || "user"}
                      </span>
                      {user.phoneNumber && (
                        <span className="phone-badge">📞 {user.phoneNumber}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="user-card-footer">
                  <span className="user-date-text">
                    Joined {formatDate(user.createdAt)}
                  </span>

                  <div className="user-card-actions">
                    <button
                      type="button"
                      className="btn-card-action btn-action-edit"
                      onClick={() => handleOpenEdit(user)}
                      title="Edit user details & role"
                      disabled={!canManageThisUser}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      className="btn-card-action btn-action-delete"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteModalUser(user);
                      }}
                      title={
                        isCurrentUser
                          ? "You cannot delete your own account"
                          : !canManageThisUser
                          ? "Only administrators can delete admin accounts"
                          : "Delete user"
                      }
                      disabled={isCurrentUser || !canManageThisUser}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── CREATE USER MODAL ────────────────────────────────────────── */}
      {createModalOpen && (
        <div
          className="user-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreateModalOpen(false);
          }}
        >
          <div className="user-modal" role="dialog" aria-modal="true">
            <div className="user-modal-header">
              <h3>Create New User</h3>
              <button
                type="button"
                className="user-modal-close"
                onClick={() => setCreateModalOpen(false)}
              >
                ✕
              </button>
            </div>

            {createError && <div className="modal-error-alert">{createError}</div>}

            <form onSubmit={handleCreateSubmit} className="user-modal-form">
              <div className="form-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={createForm.name}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="alex@company.com"
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label>Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, password: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label>Role & Permissions *</label>
                <select
                  value={createForm.role}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, role: e.target.value }))
                  }
                >
                  <option value="user">User (Standard Messaging)</option>
                  <option value="manager">Manager (User & Content Management)</option>
                  {isAdmin && <option value="admin">Administrator (Full Access)</option>}
                  <option value="viewer">Viewer (Read-only)</option>
                </select>
              </div>

              <div className="form-field">
                <label>Phone Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="+1 555-0199"
                  value={createForm.phoneNumber}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, phoneNumber: e.target.value }))
                  }
                />
              </div>

              <div className="user-modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isCreating}
                >
                  {isCreating ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT USER MODAL ──────────────────────────────────────────── */}
      {editModalUser && (
        <div
          className="user-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditModalUser(null);
          }}
        >
          <div className="user-modal" role="dialog" aria-modal="true">
            <div className="user-modal-header">
              <h3>Edit User: {editModalUser.name}</h3>
              <button
                type="button"
                className="user-modal-close"
                onClick={() => setEditModalUser(null)}
              >
                ✕
              </button>
            </div>

            {editError && <div className="modal-error-alert">{editError}</div>}

            <form onSubmit={handleEditSubmit} className="user-modal-form">
              <div className="form-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label>Role</label>
                <select
                  value={editForm.role}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, role: e.target.value }))
                  }
                  disabled={!isAdmin && editModalUser.role === "admin"}
                >
                  <option value="user">User (Standard Messaging)</option>
                  <option value="manager">Manager (User & Content Management)</option>
                  {isAdmin && <option value="admin">Administrator (Full Access)</option>}
                  <option value="viewer">Viewer (Read-only)</option>
                </select>
              </div>

              <div className="form-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  placeholder="+1 555-0199"
                  value={editForm.phoneNumber}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, phoneNumber: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label>Reset Password (Optional)</label>
                <input
                  type="password"
                  placeholder="Leave blank to keep existing password"
                  value={editForm.password}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, password: e.target.value }))
                  }
                />
                <small>Enter at least 6 characters if you wish to reset their password.</small>
              </div>

              <div className="user-modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditModalUser(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isUpdating}
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION MODAL ────────────────────────────────── */}
      {deleteModalUser && (
        <div
          className="user-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteModalUser(null);
          }}
        >
          <div className="user-modal" role="dialog" aria-modal="true">
            <div className="user-modal-header">
              <h3>Delete User</h3>
              <button
                type="button"
                className="user-modal-close"
                onClick={() => setDeleteModalUser(null)}
              >
                ✕
              </button>
            </div>

            {deleteError && <div className="modal-error-alert">{deleteError}</div>}

            <p className="delete-modal-text">
              Are you sure you want to delete this user? This action cannot be undone.
            </p>

            <div className="delete-modal-user-pill">
              <div className="user-avatar-wrap" style={{ width: 38, height: 38, fontSize: 14 }}>
                {getInitials(deleteModalUser.name)}
              </div>
              <div>
                <strong style={{ color: "var(--app-text)", display: "block" }}>
                  {deleteModalUser.name}
                </strong>
                <span style={{ color: "var(--app-text-muted)", fontSize: 12 }}>
                  {deleteModalUser.email}
                </span>
              </div>
            </div>

            <div className="user-modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteModalUser(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}