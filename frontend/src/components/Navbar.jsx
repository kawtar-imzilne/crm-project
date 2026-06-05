import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Calendar,
  Ticket,
  Receipt,
  Settings,
  Bell,
  ChevronDown,
  LogOut,
  User,
  HelpCircle,
} from "lucide-react";
import ThemeToggleButton from "./ThemeToggleButton";
import SettingsModal from "./SettingsModal"; // <-- Import de la modale

const titleMap = {
  "/home": { title: "Tableau de bord", icon: LayoutDashboard, description: "Vue d'ensemble de votre activité" },
  "/home/clients": { title: "Clients", icon: Users, description: "Gérez votre portefeuille clients" },
  "/home/payments": { title: "Paiements", icon: CreditCard, description: "Suivi des transactions" },
  "/home/subscriptions": { title: "Abonnements", icon: Calendar, description: "Gestion des abonnements" },
  "/home/tickets": { title: "Tickets", icon: Ticket, description: "Support client" },
  "/home/taxes": { title: "Taxes", icon: Receipt, description: "Gestion fiscale" },
  "/home/settings": { title: "Paramètres", icon: Settings, description: "Configuration du système" },
};

export default function Navbar({ userName, userAvatar, userRole, onLogout }) {
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState("");

  const currentPage = titleMap[location.pathname] || { 
    title: "Luxpure CRM", 
    icon: LayoutDashboard, 
    description: "Solution CRM professionnelle" 
  };
  const IconComponent = currentPage.icon;

  // Fonction pour formater la date selon les préférences utilisateur
  const formatDate = () => {
    const dateFormat = localStorage.getItem("app_dateFormat") || "fr-FR";
    const now = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    
    switch(dateFormat) {
      case "fr-FR":
        return now.toLocaleDateString('fr-FR', options);
      case "en-US":
        return now.toLocaleDateString('en-US', options);
      case "en-GB":
        return now.toLocaleDateString('en-GB', options);
      case "iso":
        return now.toISOString().split('T')[0];
      default:
        return now.toLocaleDateString('fr-FR', options);
    }
  };

  const updateDate = () => setCurrentDate(formatDate());

  useEffect(() => {
    updateDate();
    window.addEventListener("preferences-updated", updateDate);
    return () => window.removeEventListener("preferences-updated", updateDate);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-700/50 dark:border-slate-800/50 shadow-lg transition-colors duration-300">
        <div className="flex items-center justify-between px-4 py-1.5">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg">
              <IconComponent className="h-4 w-4 text-white" />
            </div>
            
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                  CRM Dashboard
                </p>
                <span className="text-slate-600 text-[10px]">/</span>
                <span className="text-[10px] text-indigo-400 font-medium">
                  {currentPage.title}
                </span>
              </div>
              <h1 className="text-base lg:text-lg font-bold text-white tracking-tight">
                {currentPage.title}
              </h1>
              <p className="text-[10px] text-slate-400 hidden lg:block">
                {currentPage.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Date dynamique */}
            <div className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-800/50 border border-slate-700">
              <Calendar className="h-3 w-3 text-slate-400" />
              <span className="text-[10px] text-slate-300">
                {currentDate}
              </span>
            </div>

            <button className="relative p-1.5 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200 group">
              <Bell className="h-3.5 w-3.5 text-slate-400 group-hover:text-white transition-colors" />
              <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-red-500 ring-1 ring-slate-800" />
            </button>

            <ThemeToggleButton className="p-1.5" />

            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 pl-2 pr-2 py-1 rounded-xl bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200 group"
              >
                <div className="relative">
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shadow-lg">
                    {userAvatar ? (
                      <img src={userAvatar} alt={userName} className="h-full w-full rounded-full object-cover" />
                    ) : (
                      userName?.charAt(0)?.toUpperCase() || "U"
                    )}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-slate-800" />
                </div>
                
                <div className="hidden lg:block text-left">
                  <p className="text-xs font-medium text-white">
                    {userName || "Utilisateur"}
                  </p>
                  <p className="text-[10px] text-slate-400">{userRole || "Administrateur"}</p>
                </div>
                
                <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProfileOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-slate-800 rounded-xl shadow-xl border border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-slate-700">
                      <p className="text-sm font-medium text-white">{userName || "Utilisateur"}</p>
                      <p className="text-xs text-slate-400 mt-0.5">Connecté depuis aujourd'hui</p>
                    </div>
                    
                    <div className="py-1">
                      <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors">
                        <User className="h-4 w-4" />
                        Mon profil
                      </button>
                      <button 
                        onClick={() => setIsSettingsOpen(true)}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors"
                      >
                        <Settings className="h-4 w-4" />
                        Paramètres
                      </button>
                      <button 
                        onClick={() => window.open('/help', '_blank')}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors"
                      >
                        <HelpCircle className="h-4 w-4" />
                        Aide
                      </button>
                    </div>
                    
                    <div className="border-t border-slate-700 my-1" />
                    
                    <button 
                      onClick={onLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-slate-700 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Déconnexion
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Modale des paramètres */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
}