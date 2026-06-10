import { useSettings } from "../../context/SettingsContext";
import RoleBadge, { ROLE_CONFIG } from "../../components/RoleBadge";
import {
  BookOpen, ArrowRight, CheckCircle, Shield, UserCog,
  Users, Lock, Unlock, Eye, Zap, Star, ChevronRight,
  Sparkles, LayoutDashboard, Briefcase, MessageCircle,
  Layers, CreditCard, Calendar, MessageSquare, BarChart3,
  Settings, HelpCircle, Target, UserCheck, FileText
} from "lucide-react";

const STEPS = [
  {
    step: 1,
    icon: Shield,
    title: "Admin Login",
    desc: "Connectez-vous avec un compte administrateur pour accéder au panneau de gestion",
    gradient: "from-indigo-600 to-purple-600",
  },
  {
    step: 2,
    icon: Users,
    title: "Ouvrir Gestion des Utilisateurs",
    desc: "Cliquez sur « Utilisateurs » dans le menu latéral (section Administration)",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    step: 3,
    icon: UserCog,
    title: "Créer un Nouvel Utilisateur",
    desc: "Cliquez sur « Nouvel Utilisateur », remplissez le nom, l'email et le mot de passe",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    step: 4,
    icon: Lock,
    title: "Sélectionner un Rôle",
    desc: "Choisissez le rôle approprié : Admin, Commercial, Agent Support ou Viewer",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    step: 5,
    icon: Zap,
    title: "Permissions Appliquées Automatiquement",
    desc: "Les permissions sont attribuées selon le rôle choisi — aucune configuration manuelle nécessaire",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    step: 6,
    icon: CheckCircle,
    title: "L'Utilisateur Accède au CRM",
    desc: "L'utilisateur peut se connecter et voir uniquement les modules autorisés par son rôle",
    gradient: "from-green-500 to-emerald-600",
  },
];

const ROLE_MODULES_VISIBLE = {
  admin: {
    label: "Admin",
    modules: [
      "Dashboard", "Leads", "Clients", "Pipeline", "Objectifs", "Équipe",
      "Abonnements", "Paiements", "Factures", "Produits", "Tickets",
      "Messagerie", "Activités", "Calendrier", "Notifications", "Rapports",
      "Paramètres", "Aide", "Gestion Utilisateurs", "Permissions",
    ],
    description: "Accès complet à tous les modules du CRM",
    gradient: "from-indigo-600 to-purple-600",
    icon: "🛡️",
    fullAccess: true,
  },
  sales: {
    label: "Commercial",
    modules: [
      "Dashboard", "Leads", "Clients", "Pipeline", "Objectifs", "Équipe",
      "Abonnements", "Paiements", "Factures", "Produits", "Tickets",
      "Messagerie", "Activités", "Calendrier", "Notifications", "Rapports",
    ],
    description: "Accès aux modules commerciaux et de vente",
    gradient: "from-blue-600 to-cyan-600",
    icon: "💼",
    fullAccess: false,
    restrictions: ["Suppression clients", "Gestion utilisateurs", "Création objectifs", "Suppression produits"],
  },
  support: {
    label: "Agent Support",
    modules: [
      "Dashboard", "Clients", "Factures", "Tickets",
      "Messagerie", "Activités", "Calendrier", "Notifications",
    ],
    description: "Accès aux modules de support client",
    gradient: "from-teal-500 to-emerald-500",
    icon: "🎧",
    fullAccess: false,
    restrictions: [
      "Leads", "Pipeline", "Objectifs", "Équipe",
      "Abonnements", "Paiements", "Produits", "Rapports",
    ],
  },
  viewer: {
    label: "Viewer",
    modules: [
      "Dashboard", "Leads", "Clients", "Pipeline", "Objectifs", "Équipe",
      "Abonnements", "Paiements", "Factures", "Produits",
      "Activités", "Calendrier", "Notifications",
    ],
    description: "Accès en lecture seule",
    gradient: "from-gray-500 to-slate-500",
    icon: "👁️",
    fullAccess: false,
    restrictions: ["Création", "Modification", "Suppression", "Tickets", "Messagerie", "Rapports"],
  },
};

const ModuleIcon = ({ name, className = "w-3.5 h-3.5" }) => {
  const icons = {
    Dashboard: LayoutDashboard,
    Leads: Users,
    Clients: Briefcase,
    Pipeline: Layers,
    Objectifs: Target,
    Équipe: UserCheck,
    Abonnements: Calendar,
    Paiements: CreditCard,
    Factures: FileText,
    Produits: FileText,
    Tickets: MessageCircle,
    Messagerie: MessageSquare,
    Activités: Star,
    Calendrier: Calendar,
    Notifications: LayoutDashboard,
    Rapports: BarChart3,
    Paramètres: Settings,
    Aide: HelpCircle,
  };
  const Icon = icons[name] || LayoutDashboard;
  return <Icon className={className} />;
};

export default function AdminGuide() {
  const { t } = useSettings();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 p-4 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-10">

        {/* ====== HEADER ====== */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium mb-4">
            <BookOpen className="w-4 h-4" />
            Guide d'administration
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Comment l'Admin Ajoute les Rôles et Permissions
          </h1>
          <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
            Gérez simplement les accès de votre équipe en attribuant un rôle à chaque utilisateur.
            Les permissions s'appliquent automatiquement.
          </p>
        </div>

        {/* ====== STEPS FLOW ====== */}
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-200 via-purple-200 to-emerald-200 -translate-x-1/2" />

          <div className="space-y-6 lg:space-y-0">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isLeft = idx % 2 === 0;
              return (
                <div key={step.step} className={`lg:flex items-center ${isLeft ? "" : "lg:flex-row-reverse"} lg:gap-8 lg:mb-6`}>
                  {/* Content Card */}
                  <div className={`lg:w-1/2 ${isLeft ? "lg:pr-8 lg:text-right" : "lg:pl-8"}`}>
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 lg:p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3 mb-3 lg:flex-row-reverse lg:justify-end">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.gradient} flex items-center justify-center shadow-md shrink-0`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">
                            Étape {step.step}
                          </span>
                          <h3 className="text-base font-bold text-slate-800">{step.title}</h3>
                        </div>
                      </div>
                      <p className={`text-sm text-slate-500 ${isLeft ? "lg:text-right" : ""}`}>{step.desc}</p>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="hidden lg:flex lg:w-12 items-center justify-center">
                    <div className={`w-10 h-10 rounded-full bg-white border-2 border-indigo-200 flex items-center justify-center shadow-md ${
                      idx === STEPS.length - 1 ? "border-emerald-300 bg-emerald-50" : ""
                    }`}>
                      {idx < STEPS.length - 1 ? (
                        <ArrowRight className="w-5 h-5 text-indigo-500" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      )}
                    </div>
                  </div>

                  {/* Spacer for the other side */}
                  <div className="hidden lg:block lg:w-1/2" />
                </div>
              );
            })}
          </div>
        </div>

        {/* ====== ROLE SELECTION VISUAL ====== */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 rounded-3xl p-8 lg:p-10 text-white text-center shadow-xl">
          <Lock className="w-10 h-10 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl lg:text-3xl font-bold mb-2">Étape 4 : Sélectionner un Rôle</h2>
          <p className="text-indigo-200 text-sm mb-8 max-w-xl mx-auto">
            4 rôles prédéfinis. Chaque rôle débloque un ensemble spécifique de permissions.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.values(ROLE_CONFIG).map((cfg) => (
              <div
                key={cfg.label}
                className={`bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-5 text-center hover:bg-white/20 transition-all`}
              >
                <div className="text-3xl mb-2">{cfg.icon}</div>
                <h4 className="font-bold text-white text-sm">{cfg.label}</h4>
                <p className="text-indigo-200 text-xs mt-1">
                  {cfg.label === "Admin" && "Accès total"}
                  {cfg.label === "Commercial" && "Ventes & CRM"}
                  {cfg.label === "Agent Support" && "Support client"}
                  {cfg.label === "Viewer" && "Lecture seule"}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ====== PERMISSIONS VISUAL SECTION ====== */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-6 h-6 text-indigo-500" />
            <h2 className="text-xl lg:text-2xl font-bold text-slate-800">
              Permissions par Rôle
            </h2>
          </div>

          <div className="space-y-5">
            {Object.entries(ROLE_MODULES_VISIBLE).map(([roleKey, roleData]) => {
              const cfg = ROLE_CONFIG[roleKey];
              return (
                <div
                  key={roleKey}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Role Header */}
                  <div className={`bg-gradient-to-r ${roleData.gradient} px-6 py-4`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{roleData.icon}</span>
                        <div>
                          <h3 className="text-lg font-bold text-white">{roleData.label}</h3>
                          <p className="text-white/80 text-sm">{roleData.description}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        roleData.fullAccess ? "bg-white/20 text-white" : "bg-white/20 text-white"
                      }`}>
                        {roleData.fullAccess ? "✅ Toutes permissions" : `${roleData.modules.length} modules`}
                      </span>
                    </div>
                  </div>

                  {/* Modules Grid */}
                  <div className="p-6">
                    {roleData.fullAccess ? (
                      <div className="flex flex-wrap gap-2">
                        {roleData.modules.map((mod) => (
                          <div
                            key={mod}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium ring-1 ring-indigo-200"
                          >
                            <ModuleIcon name={mod} />
                            {mod}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Visible modules */}
                        <div>
                          <h4 className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Modules accessibles
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {roleData.modules.map((mod) => (
                              <div
                                key={mod}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium ring-1 ring-emerald-200"
                              >
                                <ModuleIcon name={mod} />
                                {mod}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Restricted modules */}
                        {roleData.restrictions && (
                          <div>
                            <h4 className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5" />
                              Accès restreint
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {roleData.restrictions.map((mod) => (
                                <div
                                  key={mod}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-500 text-xs font-medium ring-1 ring-red-200"
                                >
                                  <Lock className="w-3 h-3" />
                                  {mod}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* CRUD Badges */}
                  <div className="px-6 pb-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {roleData.fullAccess ? (
                      <>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-700">CREATE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-700">READ</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-700">UPDATE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-100 text-red-700">DELETE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-700">EXPORT</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-100 text-purple-700">IMPORT</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-100 text-teal-700">MANAGE</span>
                      </>
                    ) : roleKey === "sales" ? (
                      <>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-700">CREATE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-700">READ</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-700">UPDATE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-700">EXPORT</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-100 text-purple-700">IMPORT</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 line-through">DELETE (restreint)</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 line-through">MANAGE USERS</span>
                      </>
                    ) : roleKey === "support" ? (
                      <>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-700">READ</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-700">CREATE TICKETS</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-700">REPLY TICKETS</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-700">EXPORT PDF</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 line-through">DELETE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 line-through">MANAGE USERS</span>
                      </>
                    ) : (
                      <>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-700">READ</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-700">EXPORT</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 line-through">CREATE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 line-through">UPDATE</span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 line-through">DELETE</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ====== SUMMARY ====== */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 lg:p-10 text-white shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl lg:text-2xl font-bold">Architecture des Rôles — Résumé</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
            <div className="bg-white/10 rounded-2xl p-5 backdrop-blur-sm">
              <h3 className="font-bold text-indigo-300 mb-2">🎯 4 Rôles</h3>
              <p className="text-slate-300">Admin, Commercial, Agent Support, Viewer — chaque rôle a un périmètre d'accès défini.</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-5 backdrop-blur-sm">
              <h3 className="font-bold text-indigo-300 mb-2">📦 ~50 Permissions</h3>
              <p className="text-slate-300">Permissions granulaires couvrant 18 modules et toutes les actions CRUD + export/import.</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-5 backdrop-blur-sm">
              <h3 className="font-bold text-indigo-300 mb-2">🔒 3 Couches de Sécurité</h3>
              <p className="text-slate-300">Frontend (Route Guards) → API (Middleware) → Base de données (Relations).</p>
            </div>
          </div>
        </div>

        {/* ====== FOOTER ====== */}
        <div className="text-center text-xs text-slate-400 pb-8">
          <p>Luxpure CRM v2.0.0 — Guide d'administration des rôles et permissions</p>
          <p className="mt-1">Généré le 09/06/2026</p>
        </div>
      </div>
    </div>
  );
}
