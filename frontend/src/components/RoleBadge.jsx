const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    gradient: "from-indigo-600 to-purple-600",
    bg: "bg-indigo-100",
    text: "text-indigo-800",
    ring: "ring-indigo-300",
    icon: "🛡️",
  },
  sales: {
    label: "Commercial",
    gradient: "from-blue-600 to-cyan-600",
    bg: "bg-blue-100",
    text: "text-blue-800",
    ring: "ring-blue-300",
    icon: "💼",
  },
  support: {
    label: "Agent Support",
    gradient: "from-teal-500 to-emerald-500",
    bg: "bg-teal-100",
    text: "text-teal-800",
    ring: "ring-teal-300",
    icon: "🎧",
  },
  viewer: {
    label: "Viewer",
    gradient: "from-gray-500 to-slate-500",
    bg: "bg-gray-100",
    text: "text-gray-700",
    ring: "ring-gray-300",
    icon: "👁️",
  },
};

export default function RoleBadge({ role, size = "sm", showIcon = true, showLabel = true }) {
  const config = ROLE_CONFIG[role];

  if (!config) {
    return (
      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 ring-1 ring-gray-200">
        {role || "Inconnu"}
      </span>
    );
  }

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-1.5 text-base",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full ring-1 ${config.bg} ${config.text} ${config.ring} ${sizeClasses[size] || sizeClasses.sm}`}
      title={config.label}
    >
      {showIcon && <span>{config.icon}</span>}
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}

export { ROLE_CONFIG };
