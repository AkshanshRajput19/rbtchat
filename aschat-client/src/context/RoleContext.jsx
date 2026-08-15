import { createContext, useContext, useMemo } from "react";

/**
 * RoleContext — single source of truth for role-based access on the frontend.
 * Derives from the `role` field already present in the session user object.
 *
 * Role hierarchy:  viewer(1) < user(2) < manager(3) < admin(4)
 */

const ROLE_LEVELS = {
  viewer: 1,
  user: 2,
  manager: 3,
  admin: 4,
};

const RoleContext = createContext({
  userRole: "user",
  isAdmin: false,
  isManager: false,
  isViewer: false,
  can: () => false,
});

export function RoleProvider({ currentUser, children }) {
  const value = useMemo(() => {
    const userRole = currentUser?.role || "user";
    const userLevel = ROLE_LEVELS[userRole] ?? ROLE_LEVELS.user;

    /**
     * can(minRole) — returns true if the user's role level is >= the required level.
     * Usage: can("admin"), can("manager"), can("user"), can("viewer")
     */
    const can = (minRole) => {
      const requiredLevel = ROLE_LEVELS[minRole] ?? ROLE_LEVELS.user;
      return userLevel >= requiredLevel;
    };

    return {
      userRole,
      isAdmin: userLevel >= ROLE_LEVELS.admin,
      isManager: userLevel >= ROLE_LEVELS.manager,
      isViewer: userRole === "viewer",
      can,
    };
  }, [currentUser?.role]);

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  return useContext(RoleContext);
}

export default RoleContext;
