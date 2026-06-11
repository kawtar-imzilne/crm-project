import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Home,
  Bell,
  Users,
  Layers,
  Ticket,
  Percent,
  LogOut,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Briefcase,
  Calendar,
  MessageCircle,
  HelpCircle,
  Zap,
  BarChart3,
  FileText,
  Menu,
  X,
  CreditCard,
  Settings,
  Target,
  UserCheck,
  MessageSquare,
  Moon,
  Sun,
  Shield,
  UserCog,
  Package
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useSettings } from "../context/SettingsContext";
import { getUnreadCount } from "../services/messageService";

// Module-access map per role
const ROLE_MODULES = {
  admin: [
    "nav.dashboard", "nav.leads", "nav.objectives", "nav.team", "nav.clients",
    "nav.pipeline", "nav.products", "nav.subscriptions", "nav.messaging",
    "nav.tickets", "nav.reports",
  ],
  sales: [
    "nav.dashboard", "nav.leads", "nav.objectives", "nav.team", "nav.clients",
    "nav.pipeline", "nav.products", "nav.subscriptions", "nav.messaging",
    "nav.tickets", "nav.reports",
  ],
  support: [
    "nav.dashboard", "nav.clients", "nav.messaging", "nav.tickets",
  ],
  viewer: [
    "nav.dashboard", "nav.leads", "nav.objectives", "nav.team", "nav.clients",
    "nav.pipeline", "nav.products", "nav.subscriptions", "nav.messaging",
  ],
};

const navItems = [
  { key: "nav.dashboard", path: "/dashboard", icon: LayoutDashboard, badge: null, color: "indigo", module: "nav.dashboard" },
  { key: "nav.leads", path: "/leads", icon: Users, badge: null, color: "blue", module: "nav.leads" },
  { key: "nav.objectives", path: "/objectives", icon: Target, badge: null, color: "fuchsia", module: "nav.objectives" },
  { key: "nav.team", path: "/team", icon: UserCheck, badge: null, color: "teal", module: "nav.team" },
  { key: "nav.clients", path: "/clients", icon: Briefcase, badge: null, color: "emerald", module: "nav.clients" },
  { key: "nav.pipeline", path: "/kanban", icon: Layers, badge: null, color: "purple", module: "nav.pipeline" },
  { key: "nav.products", path: "/products", icon: Package, badge: null, color: "blue", module: "nav.products" },
  { key: "nav.subscriptions", path: "/subscriptions", icon: Calendar, badge: null, color: "orange", module: "nav.subscriptions" },
  { key: "nav.messaging", path: "/messaging", icon: MessageSquare, badge: null, color: "blue", module: "nav.messaging" },
  { key: "nav.tickets", path: "/tickets", icon: MessageCircle, badge: "", color: "red", module: "nav.tickets" },
  { key: "nav.reports", path: "/reports", icon: BarChart3, badge: null, color: "cyan", module: "nav.reports" },
];

export default function Sidebar({ onLogout, userName, userRole, userAvatar }) {
  const avatarUrl = userAvatar ? `http://localhost:8000/storage/${userAvatar}` : null;
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isDark, toggle: toggleTheme } = useTheme();
  const { t } = useSettings();
  const location = useLocation();

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await getUnreadCount();
        setUnreadCount(res.data.data?.unread_count || 0);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleMobile = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  const getColorClasses = (color, isActive) => {
    const colors = {
      indigo: { active: "from-indigo-600 to-indigo-700", hover: "hover:bg-indigo-500/10" },
      blue: { active: "from-blue-600 to-blue-700", hover: "hover:bg-blue-500/10" },
      emerald: { active: "from-emerald-600 to-emerald-700", hover: "hover:bg-emerald-500/10" },
      purple: { active: "from-purple-600 to-purple-700", hover: "hover:bg-purple-500/10" },
      green: { active: "from-green-600 to-green-700", hover: "hover:bg-green-500/10" },
      orange: { active: "from-orange-600 to-orange-700", hover: "hover:bg-orange-500/10" },
      red: { active: "from-red-600 to-red-700", hover: "hover:bg-red-500/10" },
      fuchsia: { active: "from-fuchsia-600 to-fuchsia-700", hover: "hover:bg-fuchsia-500/10" },
      teal: { active: "from-teal-600 to-teal-700", hover: "hover:bg-teal-500/10" },
      cyan: { active: "from-cyan-600 to-cyan-700", hover: "hover:bg-cyan-500/10" },
      teal: { active: "from-teal-600 to-teal-700", hover: "hover:bg-teal-500/10" },
      gray: { active: "from-gray-600 to-gray-700", hover: "hover:bg-gray-500/10" },
    };
    return colors[color] || colors.indigo;
  };

  const sidebarWidth = isCollapsed ? "w-20" : "w-64";

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMobile}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gray-900 text-white shadow-lg dark:bg-slate-800"
      >
        <Menu size={20} />
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
          onClick={toggleMobile}
        />
      )}

      {/* Sidebar Desktop & Mobile */}
      <aside
        className={`
          ${sidebarWidth} h-screen bg-white border-r border-gray-200 shadow-sm
          dark:bg-gradient-to-b dark:from-slate-900 dark:via-slate-800 dark:to-slate-900
          dark:border-slate-700/50 flex flex-col justify-between dark:shadow-2xl
          transition-all duration-300 ease-in-out
          ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}
          ${isMobileOpen ? 'fixed left-0 top-0 z-50' : 'hidden lg:flex'}
        `}
      >
        <div>
          <div className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-4 py-5 border-b border-gray-200 dark:border-slate-700/50`}>
            {!isCollapsed && (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Zap className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-lg tracking-wide bg-gradient-to-r from-gray-900 to-gray-500 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  Luxpure CRM
                </span>
              </div>
            )}
            
            {isCollapsed && (
              <div className="h-9 w-9 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg mx-auto">
                <Zap className="h-4 w-4 text-white" />
              </div>
            )}
            
            <button
              onClick={toggleSidebar}
              className="hidden lg:flex absolute -right-3 top-6 h-6 w-6 rounded-full bg-gray-200 border border-gray-300 text-gray-600 items-center justify-center hover:bg-gray-300 dark:bg-slate-700 dark:border-slate-600 dark:text-white dark:hover:bg-slate-600 transition-all duration-200 shadow-md"
            >
              {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
            </button>
          </div>

          {!isCollapsed && (
            <div className="mx-4 mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-100 to-gray-50 border border-gray-200 dark:from-slate-800/50 dark:to-slate-800/30 dark:border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold shadow-lg overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={userName} className="h-full w-full object-cover" />
                  ) : (
                    userName?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate dark:text-white">{userName || t('nav.user')}</p>
                  <p className="text-xs text-gray-500 truncate dark:text-slate-400">{userRole || t('nav.admin')}</p>
                </div>
              </div>
            </div>
          )}

          {isCollapsed && (
            <div className="flex justify-center mt-4">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold shadow-lg overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={userName} className="h-full w-full object-cover" />
                ) : (
                  userName?.charAt(0)?.toUpperCase() || "U"
                )}
              </div>
            </div>
          )}

          <nav className="mt-6 px-3 space-y-1">
            {navItems
              .filter((item) => {
                const allowed = ROLE_MODULES[userRole] || [];
                return allowed.includes(item.module);
              })
              .map((item) => {
              const Icon = item.icon;
              const colors = getColorClasses(item.color, false);
              const label = t(item.key);
              const isActive = location.pathname === item.path;
              const badge = item.key === "nav.messaging" && unreadCount > 0
                ? unreadCount > 99 ? "99+" : unreadCount
                : item.badge;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                    ${isCollapsed ? 'justify-center' : ''}
                    ${isActive 
                      ? `bg-gradient-to-r ${colors.active} text-white shadow-md` 
                      : `text-gray-600 ${colors.hover} hover:text-white dark:text-slate-300`
                    }
                  `}
                  title={isCollapsed ? label : ""}
                >
                  <Icon 
                    size={18} 
                    className={`${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white dark:text-slate-400'} transition-colors`}
                  />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 tracking-wide">{label}</span>
                      {badge && (
                        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
                          {badge}
                        </span>
                      )}
                    </>
                  )}
                  {isCollapsed && badge && (
                    <span className="absolute top-0 right-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white">
                      {badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-slate-700/50 space-y-2">

          {/* Admin section — only visible for admin role */}
          {userRole === "admin" && (
            <>
              <NavLink
                to="/admin/users"
                className={({ isActive }) => `
                  flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200
                  ${isCollapsed ? 'justify-center' : ''}
                  ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-indigo-50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }
                `}
                title={isCollapsed ? t('nav.users') : ""}
              >
                <UserCog size={18} />
                {!isCollapsed && <span>{t('nav.users')}</span>}
              </NavLink>

              <NavLink
                to="/admin/permissions"
                className={({ isActive }) => `
                  flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200
                  ${isCollapsed ? 'justify-center' : ''}
                  ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-indigo-50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }
                `}
                title={isCollapsed ? "Permissions" : ""}
              >
                <Shield size={18} />
                {!isCollapsed && <span>Permissions</span>}
              </NavLink>
            </>
          )}

          <NavLink
            to="/settings"
            className={({ isActive }) => `
              flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200
              ${isCollapsed ? 'justify-center' : ''}
              ${isActive
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }
            `}
            title={isCollapsed ? t('nav.settings') : ""}
          >
            <Settings size={18} />
            {!isCollapsed && <span>{t('nav.settings')}</span>}
          </NavLink>

          <button
            onClick={toggleTheme}
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-all duration-200 ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? (isDark ? t('nav.light_mode') : t('nav.dark_mode')) : ""}
          >
            {isDark ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-gray-400 dark:text-slate-400" />}
            {!isCollapsed && <span>{isDark ? t('nav.light_mode') : t('nav.dark_mode')}</span>}
          </button>

          <NavLink
            to="/help"
            className={({ isActive }) => `
              flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200
              ${isCollapsed ? 'justify-center' : ''}
              ${isActive
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }
            `}
            title={isCollapsed ? t('nav.help') : ""}
          >
            <HelpCircle size={18} />
            {!isCollapsed && <span>{t('nav.help')}</span>}
          </NavLink>
         
          {!isCollapsed && (
            <p className="text-center text-xs text-gray-400 dark:text-slate-500 mt-4">
              {t('nav.version')}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}