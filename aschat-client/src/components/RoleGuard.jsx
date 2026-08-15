import { useRole } from "../context/RoleContext";

/**
 * RoleGuard — wraps any UI element and renders it only if the user meets the
 * minimum role requirement. Renders a clean access-denied notice otherwise.
 *
 * Props:
 *   minRole   — "viewer" | "user" | "manager" | "admin"  (default: "user")
 *   silent    — if true, renders nothing instead of the access-denied notice
 *   children  — the content to protect
 *
 * Usage:
 *   <RoleGuard minRole="admin">
 *     <AdminOnlyWidget />
 *   </RoleGuard>
 */
function RoleGuard({ minRole = "user", silent = false, children }) {
  const { can } = useRole();

  if (can(minRole)) {
    return children;
  }

  if (silent) {
    return null;
  }

  return (
    <div className="role-guard-denied">
      <div className="role-guard-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" />
          <path d="M12 9v4" />
          <circle cx="12" cy="16" r="0.5" fill="currentColor" />
        </svg>
      </div>
      <h2>Access Restricted</h2>
      <p>You don&apos;t have permission to view this page. Please contact your administrator if you believe this is a mistake.</p>
    </div>
  );
}

export default RoleGuard;
