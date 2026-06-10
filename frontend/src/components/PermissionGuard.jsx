import { useAuth } from "../context/AuthContext";

// Action-level permissions per role
const ROLE_ACTIONS = {
  admin: {
    create: true,
    edit: true,
    delete: true,
    export: true,
    import: true,
    assign: true,
    manage_roles: true,
  },
  sales: {
    create: true,
    edit: true,
    delete: false, // restricted delete
    export: true,
    import: true,
    assign: true,
    manage_roles: false,
  },
  support: {
    create: false,
    edit: false,
    delete: false,
    export: false,
    import: false,
    assign: false,
    manage_roles: false,
  },
  viewer: {
    create: false,
    edit: false,
    delete: false,
    export: true,
    import: false,
    assign: false,
    manage_roles: false,
  },
};

export default function PermissionGuard({
  action,
  role,
  fallback = null,
  children,
}) {
  const { user } = useAuth();

  if (!user) return null;

  const userRole = role || user.role;
  const actions = ROLE_ACTIONS[userRole];

  if (!actions || !actions[action]) {
    return fallback;
  }

  return children;
}

/**
 * Helper to check if user can perform an action.
 * Usage in JS conditionals:  can(user, "edit")
 */
export function can(user, action) {
  if (!user) return false;
  const actions = ROLE_ACTIONS[user.role];
  return actions?.[action] === true;
}
