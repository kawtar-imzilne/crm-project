import { useState, useEffect } from "react";
import { useSettings } from "../../context/SettingsContext";
import { getRoles, getRolePermissions, getAllPermissions, updateRolePermissions } from "../../services/userService";
import RoleBadge from "../../components/RoleBadge";
import { useToast } from "../../hooks/useToast";
import {
  Shield, Check, Loader2, Save, RotateCcw, Info
} from "lucide-react";

const ROLE_NAMES = ["admin"];

const MODULE_LABELS = {
  dashboard: "Dashboard",
  leads: "Leads",
  objectives: "Objectifs",
  clients: "Clients",
  pipeline: "Pipeline",
  products: "Produits",
  subscriptions: "Abonnements",
  messaging: "Messagerie",
  tickets: "Tickets",
};

const ACTION_LABELS = {
  view: "Voir",
  create: "Créer",
  edit: "Modifier",
  delete: "Supprimer",
  export: "Exporter",
  import: "Importer",
  move: "Déplacer",
  cancel: "Annuler",
  reply: "Répondre",
  edit_status: "Modifier Statut",
  assign: "Assigner",
  send: "Envoyer",
};

const MODULE_KEYS = {
  dashboard: 'nav.dashboard',
  leads: 'nav.leads',
  objectives: 'nav.objectives',
  clients: 'nav.clients',
  pipeline: 'nav.pipeline',
  products: 'nav.products',
  subscriptions: 'nav.subscriptions',
  messaging: 'nav.messaging',
  tickets: 'nav.tickets',
};

const ACTION_ORDER = [
  "view", "create", "edit", "delete", "export", "import",
  "move", "cancel", "reply", "edit_status", "assign", "send",
];

export default function AdminPermissions() {
  const { t } = useSettings();
  const toast = useToast();
  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState({});
  const [rolePerms, setRolePerms] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editedPerms, setEditedPerms] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        getRoles(),
        getAllPermissions(),
      ]);
      setRoles(rolesRes.data.data || []);
      setAllPermissions(permsRes.data.data || {});

      const permMap = {};
      for (const role of ROLE_NAMES) {
        try {
          const res = await getRolePermissions(role);
          permMap[role] = res.data.data || {};
        } catch {
          permMap[role] = {};
        }
      }
      setRolePerms(permMap);
    } catch {
      toast.error("Erreur lors du chargement des permissions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);



  const currentPerms = rolePerms["admin"] || {};
  const allModulePerms = allPermissions;

  const getInitialGranted = (module, action) => {
    const modulePerms = currentPerms[module] || [];
    return modulePerms.some((p) => p.action === action);
  };

  const isPermGranted = (module, action) => {
    const key = `${module}.${action}`;
    if (key in editedPerms) return editedPerms[key];
    return getInitialGranted(module, action);
  };

  const togglePerm = (module, action) => {
    const key = `${module}.${action}`;
    setEditedPerms((prev) => {
      const current = key in prev ? prev[key] : getInitialGranted(module, action);
      return { ...prev, [key]: !current };
    });
    setHasChanges(true);
  };

  const selectAllModule = (module) => {
    const perms = allModulePerms[module] || [];
    setEditedPerms((prev) => {
      const updates = {};
      perms.forEach((p) => { updates[`${module}.${p.action}`] = true; });
      return { ...prev, ...updates };
    });
    setHasChanges(true);
  };

  const deselectAllModule = (module) => {
    const perms = allModulePerms[module] || [];
    setEditedPerms((prev) => {
      const updates = {};
      perms.forEach((p) => { updates[`${module}.${p.action}`] = false; });
      return { ...prev, ...updates };
    });
    setHasChanges(true);
  };

  const resetRole = () => {
    setEditedPerms({});
    setHasChanges(false);
  };

  const buildPermissionList = () => {
    const perms = [];
    Object.entries(allModulePerms).forEach(([module, actions]) => {
      actions.forEach((p) => {
        const key = `${module}.${p.action}`;
        if (key in editedPerms) {
          if (editedPerms[key]) perms.push(p.name);
        } else if (getInitialGranted(module, p.action)) {
          perms.push(p.name);
        }
      });
    });
    return perms;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const permissionNames = buildPermissionList();
      await updateRolePermissions("admin", permissionNames);
      toast.success("Permissions mises à jour avec succès");
      setEditedPerms({});
      setHasChanges(false);
      const res = await getRolePermissions("admin");
      setRolePerms((prev) => ({ ...prev, ["admin"]: res.data.data || {} }));
    } catch (err) {
      const msg = err?.response?.data?.message
        || (err?.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(', ') : null)
        || "Erreur lors de la sauvegarde";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const modules = Object.keys(allModulePerms).filter((m) => MODULE_LABELS[m]).sort();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg shadow-indigo-200">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                {t('permissions.page_title')}
              </h1>
              <p className="text-sm text-slate-400 mt-1">{t('permissions.page_desc')}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {hasChanges && (
              <button
                onClick={resetRole}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 shadow-sm transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Réinitialiser
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md transition-all ${
                hasChanges
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg hover:-translate-y-0.5"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? "Sauvegarde..." : "Enregistrer"}
            </button>
          </div>
        </div>

        {/* Role Card */}
        <div className="bg-white rounded-2xl border border-indigo-300 ring-2 ring-indigo-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <RoleBadge role="admin" size="md" />
            <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
              {Object.values(rolePerms.admin || {}).reduce((acc, perms) => acc + perms.length, 0)} permissions
            </span>
          </div>
          <p className="text-xs text-slate-400">Accès complet à tous les modules</p>
        </div>

        {/* Permission Matrix */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <RoleBadge role={"admin"} size="sm" />
              <span className="text-slate-400">—</span>
              <span>Permissions par module</span>
            </h3>
            <span className="text-xs text-slate-400">
              {hasChanges ? "Modifications non enregistrées" : "Aucune modification"}
            </span>
          </div>
          <div className="divide-y divide-slate-50">
            {modules.map((module) => {
              const perms = allModulePerms[module] || [];
              const sortedPerms = [...perms].sort(
                (a, b) => ACTION_ORDER.indexOf(a.action) - ACTION_ORDER.indexOf(b.action)
              );
              const grantedCount = sortedPerms.filter((p) => isPermGranted(module, p.action)).length;
              return (
                <div key={module} className="px-5 py-4 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${
                        grantedCount > 0 ? "bg-emerald-500" : "bg-slate-200"
                      }`} />
                      <span className="text-sm font-semibold text-slate-700">
                        {MODULE_LABELS[module] || module}
                      </span>
                      <span className="text-[11px] text-slate-400 ml-1">
                        ({grantedCount}/{sortedPerms.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => selectAllModule(module)}
                        className="text-[11px] font-medium text-indigo-500 hover:text-indigo-700 hover:underline transition-colors"
                      >
                        Tout sélectionner
                      </button>
                      <span className="text-slate-200">|</span>
                      <button
                        onClick={() => deselectAllModule(module)}
                        className="text-[11px] font-medium text-slate-400 hover:text-slate-600 hover:underline transition-colors"
                      >
                        Tout désélectionner
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sortedPerms.map((p) => {
                      const granted = isPermGranted(module, p.action);
                      return (
                        <button
                          key={p.name}
                          onClick={() => togglePerm(module, p.action)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            granted
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300"
                              : "bg-white text-slate-400 border-slate-200 hover:border-slate-300 hover:text-slate-600"
                          }`}
                        >
                          {granted ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <div className="w-3 h-3 rounded-sm border border-slate-300" />
                          )}
                          {ACTION_LABELS[p.action] || p.action}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {modules.length === 0 && (
              <div className="px-5 py-12 text-center text-sm text-slate-400">
                Aucune permission trouvée
              </div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-semibold text-slate-800">Légende des actions</h3>
          </div>
          <div className="flex flex-wrap gap-2">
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
