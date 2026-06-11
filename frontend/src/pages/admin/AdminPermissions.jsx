import { useState, useEffect } from "react";
import { useSettings } from "../../context/SettingsContext";
import { getRoles, getRolePermissions } from "../../services/userService";
import RoleBadge from "../../components/RoleBadge";
import {
  Shield, Lock, Unlock, Check, X as XIcon, Loader2,
  ChevronDown, ChevronRight, Info
} from "lucide-react";

const ROLE_NAMES = ["admin", "sales", "support", "viewer"];

const MODULE_LABELS = {
  dashboard: "Dashboard",
  leads: "Leads",
  clients: "Clients",
  pipeline: "Pipeline",
  objectives: "Objectifs",
  team: "Équipe",
  subscriptions: "Abonnements",
  payments: "Paiements",
  invoices: "Factures",
  products: "Produits",
  tickets: "Tickets",
  messaging: "Messagerie",
  notifications: "Notifications",
  activities: "Activités",
  calendar: "Calendrier",
  reports: "Rapports",
  users: "Utilisateurs",
};

const ACTION_LABELS = {
  view: "View",
  view_team: "View Team",
  view_pipeline: "View Pipeline",
  view_report: "View Report",
  create: "Create",
  edit: "Edit",
  delete: "Delete",
  export: "Export",
  import: "Import",
  move: "Move",
  cancel: "Cancel",
  generate_invoice: "Generate Invoice",
  reply: "Reply",
  edit_status: "Edit Status",
  assign: "Assign",
  export_pdf: "Export PDF",
  send: "Send",
  conversation_create: "Create Conversation",
  mark_read: "Mark Read",
  manage_roles: "Manage Roles",
  send_email: "Send Email",
};

const MODULE_KEYS = {
  dashboard: 'nav.dashboard',
  leads: 'nav.leads',
  clients: 'nav.clients',
  pipeline: 'nav.pipeline',
  objectives: 'nav.objectives',
  team: 'nav.team',
  subscriptions: 'nav.subscriptions',
  payments: 'nav.payments',
  invoices: 'page_title.invoices',
  products: 'nav.products',
  tickets: 'nav.tickets',
  messaging: 'nav.messaging',
  notifications: 'page_title.notifications',
  activities: 'page_title.activities',
  calendar: 'page_title.calendar',
  reports: 'nav.reports',
  users: 'nav.users',
};

const ROLE_GRADIENTS = {
  admin: "from-indigo-600 to-purple-600",
  sales: "from-blue-600 to-cyan-600",
  support: "from-teal-500 to-emerald-500",
  viewer: "from-gray-500 to-slate-500",
};

export default function AdminPermissions() {
  const { t } = useSettings();
  const [roles, setRoles] = useState([]);
  const [permissionsByRole, setPermissionsByRole] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedRole, setExpandedRole] = useState("admin");

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const rolesRes = await getRoles();
        setRoles(rolesRes.data.data || []);

        const permMap = {};
        for (const role of ROLE_NAMES) {
          try {
            const res = await getRolePermissions(role);
            permMap[role] = res.data.data || {};
          } catch {
            permMap[role] = {};
          }
        }
        setPermissionsByRole(permMap);
      } catch {
        console.error("Failed to load permissions");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const getAllModules = () => {
    const modules = new Set();
    Object.values(permissionsByRole).forEach((rolePerms) => {
      Object.keys(rolePerms).forEach((mod) => modules.add(mod));
    });
    return Array.from(modules).sort();
  };

  const getRolePermsForModule = (role, module) => {
    return permissionsByRole[role]?.[module] || [];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      </div>
    );
  }

  const modules = getAllModules();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg shadow-indigo-200">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
              {t('permissions.page_title')}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {t('permissions.page_desc')}
            </p>
          </div>
        </div>

        {/* Role Cards - Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROLE_NAMES.map((roleName) => {
            const totalPerms = Object.values(permissionsByRole[roleName] || {})
              .reduce((acc, perms) => acc + perms.length, 0);
            return (
              <button
                key={roleName}
                onClick={() => setExpandedRole(roleName)}
                className={`bg-white rounded-2xl border shadow-sm p-5 text-left transition-all hover:shadow-md ${
                  expandedRole === roleName
                    ? "border-indigo-300 ring-2 ring-indigo-200"
                    : "border-slate-100"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <RoleBadge role={roleName} size="md" />
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
                    {totalPerms} {t('permissions.permissions_count')}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {roleName === "admin" && t('permissions.role_admin')}
                  {roleName === "sales" && t('permissions.role_sales')}
                  {roleName === "support" && t('permissions.role_support')}
                  {roleName === "viewer" && t('permissions.role_viewer')}
                </p>
              </button>
            );
          })}
        </div>

        {/* Detailed Matrix */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">
              {t('permissions.detailed_matrix')} — {ROLE_NAMES.find((r) => r === expandedRole) && (
                <RoleBadge role={expandedRole} size="sm" />
              )}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-48">{t('permissions.module_header')}</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('permissions.permissions_header')}</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((module) => {
                  const perms = getRolePermsForModule(expandedRole, module);
                  return (
                    <tr key={module} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            perms.length > 0 ? "bg-emerald-500" : "bg-slate-200"
                          }`} />
                          <span className="font-medium text-slate-700">
                            {t(MODULE_KEYS[module]) || module}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {perms.length > 0 ? (
                            perms.map((perm) => (
                              <span
                                key={perm.name}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              >
                                <Check className="w-3 h-3" />
                                {ACTION_LABELS[perm.action] || perm.action}
                              </span>
                            ))
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-50 text-slate-400 ring-1 ring-slate-200">
                              <XIcon className="w-3 h-3" />
                              {t('permissions.no_access')}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary badges */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-semibold text-slate-800">{t('permissions.legend_title')}</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {Object.entries(ACTION_LABELS).map(([action, label]) => (
              <span
                key={action}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-50 text-slate-600 ring-1 ring-slate-200"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
