import { useLocation } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Calendar,
  Ticket,
  Settings,
  ChevronDown,
  LogOut,
  User,
  HelpCircle,
  Moon,
  Sun,
  UserCircle,
  Sparkles,
  Activity,
  Clock,
  Star,
  Shield,
  Zap,
  Lock,
  Target,
  Layers,
  MessageCircle,
  FileText,
  Package,
  Bell
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useSettings } from "../context/SettingsContext";
import ProfileDrawer from "./ProfileDrawer";
import SettingsModal from "./SettingsModal";
import NotificationBell from "./NotificationBell";
import MessageBell from "./MessageBell";

const navKeys = {
  "/dashboard": { key: "nav.dashboard", icon: LayoutDashboard },
  "/clients": { key: "nav.clients", icon: Users },
  "/payments": { key: "nav.payments", icon: CreditCard },
  "/subscriptions": { key: "nav.subscriptions", icon: Calendar },
  "/tickets": { key: "nav.tickets", icon: Ticket },
  "/settings": { key: "nav.settings", icon: Settings },
  "/leads": { key: "nav.leads", icon: Users },
  "/objectives": { key: "nav.objectives", icon: Target },
  "/kanban": { key: "nav.pipeline", icon: Layers },
  "/messaging": { key: "nav.messaging", icon: MessageCircle },
  "/notifications": { key: "nav.notifications", icon: Bell },
  "/invoices": { key: "nav.invoices", icon: FileText },
  "/products": { key: "nav.products", icon: Package },
  "/calendar": { key: "nav.calendar", icon: Calendar },
  "/activities": { key: "nav.activities", icon: Activity },
};

export default function Navbar({ userName, userAvatar, userRole, onLogout }) {
  const location = useLocation();
  const { user: contextUser } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { isDark, toggle: toggleTheme } = useTheme();
  const { t, formatDate } = useSettings();

  const user = contextUser || { name: userName, role: userRole, avatar_path: userAvatar };
  const displayName = user?.name || user?.nom || `${user?.prenom || ''} ${user?.nom || ''}`.trim() || t('nav.user');

  const hasAvatar = user?.avatar_path && user.avatar_path !== null;
  const avatarUrl = hasAvatar ? `http://localhost:8000/storage/${user.avatar_path}` : null;

  const pageKey = navKeys[location.pathname];
  const currentPage = pageKey
    ? { title: t(pageKey.key), icon: pageKey.icon, description: t(pageKey.key + '_desc') }
    : { title: 'Luxpure CRM', icon: LayoutDashboard, description: t('nav.dashboard_desc') };
  const IconComponent = currentPage.icon;
  const formattedDate = formatDate(new Date().toISOString());

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-200/80 shadow-sm dark:bg-slate-900/80 dark:border-slate-700/50 dark:shadow-lg transition-colors duration-300">
      <div className="flex items-center justify-between px-5 py-2">
        <div className="flex items-center gap-3">
          {/* Logo avec icone */}
          <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 shadow-lg shadow-sky-500/20">
            <IconComponent className="h-4.5 w-4.5 text-white" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] dark:text-slate-500">
                Luxpure CRM
              </p>
              <span className="text-gray-300 text-[10px] dark:text-slate-600">/</span>
              <span className="text-[10px] text-sky-500 font-semibold dark:text-sky-400">
                {currentPage.title}
              </span>
              <p className="text-[10px] text-slate-400 hidden lg:block">
                {currentPage.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <h1 className="text-sm lg:text-base font-bold text-gray-900 tracking-tight dark:text-white flex items-center gap-2">
              {currentPage.title}
              <IconComponent className="h-3.5 w-3.5 text-sky-400" />
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Date avec calendrier */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-gray-100/50 to-gray-50/50 border border-gray-200/60 dark:from-slate-800/30 dark:to-slate-800/10 dark:border-slate-700/40">
            <Calendar className="h-3 w-3 text-sky-400" />
            <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400">
              {formattedDate}
            </span>
          </div>

          <MessageBell />
          <NotificationBell />

          {/* Thème */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-400 hover:text-sky-500 hover:bg-sky-50 dark:text-slate-400 dark:hover:text-sky-400 dark:hover:bg-sky-500/10 transition-all duration-200"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Séparateur */}
          <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 mx-1" />

          {/* Section profil */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800/50 transition-all duration-200 group"
            >
              <div className="relative">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-sky-500/20 overflow-hidden">
                  {hasAvatar && avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                  ) : (
                    <UserCircle className="h-5 w-5" strokeWidth={1.5} />
                  )}
                </div>
                <div className="absolute -bottom-px -right-px h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 z-50" />
              </div>

              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                  {displayName}
                  <Sparkles className="h-3 w-3 text-sky-400" />
                </p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 flex items-center gap-1">
                  {user?.role || userRole || t('nav.user')}
                  {user?.role === "admin" && <Shield className="h-2.5 w-2.5 text-sky-400" />}
                  {user?.role === "manager" && <Star className="h-2.5 w-2.5 text-sky-400" />}
                </p>
              </div>

              <ChevronDown className={`h-5 w-5 text-gray-400 dark:text-slate-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Menu déroulant profil */}
            {isProfileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-xl rounded-xl shadow-xl border border-gray-200 dark:bg-slate-800/95 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700 flex items-center gap-2">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white font-bold shadow-md">
                      {hasAvatar && avatarUrl ? (
                        <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover rounded-full" />
                      ) : (
                        <UserCircle className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        {displayName}
                        <Zap className="h-3 w-3 text-sky-400" />
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400 flex items-center gap-1">
                        {t('profile.connected')}
                        <Clock className="h-2.5 w-2.5 text-slate-400" />
                      </p>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setIsProfileSettingsOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-sky-50 hover:text-sky-600 dark:text-slate-300 dark:hover:bg-sky-500/10 dark:hover:text-sky-400 transition-colors"
                    >
                      <User className="h-4 w-4" />
                      {t('profile.my_profile')}
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-sky-50 hover:text-sky-600 dark:text-slate-300 dark:hover:bg-sky-500/10 dark:hover:text-sky-400 transition-colors">
                      <Lock className="h-4 w-4" />
                      {t('profile.security')}
                    </button>
                    <button
                      onClick={() => {
                        setIsSettingsOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-sky-50 hover:text-sky-600 dark:text-slate-300 dark:hover:bg-sky-500/10 dark:hover:text-sky-400 transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      {t('nav.settings')}
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-sky-50 hover:text-sky-600 dark:text-slate-300 dark:hover:bg-sky-500/10 dark:hover:text-sky-400 transition-colors">
                      <HelpCircle className="h-4 w-4" />
                      {t('profile.help')}
                    </button>
                  </div>

                  <div className="border-t border-gray-100 dark:border-slate-700 my-1" />

                  <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('auth.logout')}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ProfileDrawer - panel latéral droit */}
      <ProfileDrawer 
        isOpen={isProfileSettingsOpen} 
        onClose={() => setIsProfileSettingsOpen(false)} 
      />

      {/* SettingsModal */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </header>
  );
}