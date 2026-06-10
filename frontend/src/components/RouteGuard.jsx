import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Module permission map per role
const ROLE_MODULES = {
  admin: [
    "dashboard", "leads", "objectives", "team", "clients", "pipeline",
    "subscriptions", "products", "tickets",
    "messaging", "activities", "calendar", "notifications", "settings",
    "help", "reports", "users", "admin",
  ],
  sales: [
    "dashboard", "leads", "objectives", "team", "clients", "pipeline",
    "subscriptions", "products", "tickets",
    "messaging", "activities", "calendar", "notifications", "settings",
    "help", "reports",
  ],
  support: [
    "dashboard", "clients", "subscriptions", "tickets",
    "messaging", "activities", "calendar", "notifications", "settings", "help",
  ],
  viewer: [
    "dashboard", "leads", "clients", "pipeline", "objectives", "team",
    "subscriptions", "products",
    "messaging", "activities", "calendar", "notifications", "settings", "help",
  ],
};

export default function RouteGuard({ module, children }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  const allowedModules = ROLE_MODULES[user.role] || [];

  if (!allowedModules.includes(module)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
