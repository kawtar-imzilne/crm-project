import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Home,
  Users,
  CreditCard,
  Layers,
  Ticket,
  Percent,
  Settings,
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
  X
} from "lucide-react";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, badge: null, color: "indigo" },
  { label: "Leads", path: "/leads", icon: Users, badge: null, color: "blue" },
  { label: "Clients", path: "/clients", icon: Briefcase, badge: null, color: "emerald" },
  { label: "Pipeline", path: "/kanban", icon: Layers, badge: null, color: "purple" },
  { label: "Paiements", path: "/payments", icon: CreditCard, badge: null, color: "green" },
  { label: "Abonnements", path: "/subscriptions", icon: Calendar, badge: null, color: "orange" },
  { label: "Tickets", path: "/tickets", icon: MessageCircle, badge: "", color: "red" },
  { label: "Taxes", path: "/taxes", icon: Percent, badge: null, color: "teal" },
  { label: "Rapports", path: "/reports", icon: BarChart3, badge: null, color: "cyan" },
  { label: "Paramètres", path: "/settings", icon: Settings, badge: null, color: "gray" },
];

export default function Sidebar({ onLogout, userName, userRole }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();

  // Fermer le menu mobile quand on change de page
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
      teal: { active: "from-teal-600 to-teal-700", hover: "hover:bg-teal-500/10" },
      cyan: { active: "from-cyan-600 to-cyan-700", hover: "hover:bg-cyan-500/10" },
      gray: { active: "from-gray-600 to-gray-700", hover: "hover:bg-gray-500/10" },
    };
    return colors[color] || colors.indigo;
  };

  const sidebarWidth = isCollapsed ? "w-20" : "w-64";
  const contentMargin = isCollapsed ? "ml-20" : "ml-64";

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMobile}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-slate-800 text-white shadow-lg"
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
          ${sidebarWidth} h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 
          border-r border-slate-700/50 flex flex-col justify-between shadow-2xl
          transition-all duration-300 ease-in-out fixed left-0 top-0 z-40
          ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header with Logo & Collapse Button */}
        <div>
          {/* Logo Section */}
          <div className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-4 py-5 border-b border-slate-700/50`}>
            {!isCollapsed && (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Zap className="h-4 w-4 text-white" />
                </div>
                <span className="text-white font-bold text-lg tracking-wide bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Luxpure CRM
                </span>
              </div>
            )}
            
            {isCollapsed && (
              <div className="h-9 w-9 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg mx-auto">
                <Zap className="h-4 w-4 text-white" />
              </div>
            )}
            
            {/* Collapse Button Desktop */}
            <button
              onClick={toggleSidebar}
              className="hidden lg:flex absolute -right-3 top-6 h-6 w-6 rounded-full bg-slate-700 border border-slate-600 text-white items-center justify-center hover:bg-slate-600 transition-all duration-200 shadow-md"
            >
              {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
            </button>
          </div>

          {/* User Info (Condensed) */}
          {!isCollapsed && (
            <div className="mx-4 mt-4 p-3 rounded-xl bg-gradient-to-r from-slate-800/50 to-slate-800/30 border border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold shadow-lg">
                  {userName?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{userName || "Utilisateur"}</p>
                  <p className="text-xs text-slate-400 truncate">{userRole || "Administrateur"}</p>
                </div>
              </div>
            </div>
          )}

          {isCollapsed && (
            <div className="flex justify-center mt-4">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold shadow-lg">
                {userName?.charAt(0)?.toUpperCase() || "U"}
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="mt-6 px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const colors = getColorClasses(item.color, false);
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                    ${isCollapsed ? 'justify-center' : ''}
                    ${isActive 
                      ? `bg-gradient-to-r ${colors.active} text-white shadow-md` 
                      : `text-slate-300 ${colors.hover} hover:text-white`
                    }
                  `}
                  title={isCollapsed ? item.label : ""}
                >
                  <Icon 
                    size={18} 
                    className={`${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'} transition-colors`}
                  />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 tracking-wide">{item.label}</span>
                      {item.badge && (
                        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {isCollapsed && item.badge && (
                    <span className="absolute top-0 right-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="p-4 border-t border-slate-700/50 space-y-2">
          {/* Help Button */}
          <button
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800 transition-all duration-200 ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? "Aide" : ""}
          >
            <HelpCircle size={18} />
            {!isCollapsed && <span>Aide & Support</span>}
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white transition-all duration-200 shadow-md ${isCollapsed ? 'justify-center' : ''}`}
            title={isCollapsed ? "Déconnexion" : ""}
          >
            <LogOut size={16} />
            {!isCollapsed && <span>Déconnexion</span>}
          </button>

          {/* Version Info */}
          {!isCollapsed && (
            <p className="text-center text-xs text-slate-500 mt-4">
              Version 2.0.0
            </p>
          )}
        </div>
      </aside>

      {/* Spacer for content */}
      <div className={`hidden lg:block ${contentMargin} transition-all duration-300`} />
    </>
  );
}