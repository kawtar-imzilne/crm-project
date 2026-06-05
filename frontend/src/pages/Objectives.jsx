import { useCallback, useEffect, useState } from "react";
import {
  PlusCircle,
  CalendarDays,
  DollarSign,
  Users,
  Target,
  ChevronDown,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  BarChart3,
  LineChart as LineChartIcon,
  PieChart,
  Trophy,
  X,
  Check,
  Activity,
  Phone,
  CircleDollarSign,
  Gauge,
  Zap,
  ArrowUpRight,
  MoreHorizontal,
  Filter,
  Download,
  Share2,
  Bell,
  Star,
  UserPlus,
  Clock,
  Award,
  Eye,
  ThumbsUp,
  TrendingDown,
  LayoutGrid,
  Sparkles,
  Shield,
  Edit2,
  Trash2,
  AlertTriangle,
  ArrowLeft,
  Search
} from "lucide-react";
import { 
  getObjectiveStats, 
  getObjectiveEvolution, 
  createObjective, 
  updateObjective,
  deleteObjective,
  getObjectives, 
  getObjectiveDetails,
  refreshSingleObjective
} from "../services/objectiveService";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const typeConfigFallback = {
  revenue: {
    title: "Chiffre d'affaires",
    color: "#10B981",
    bgColor: "rgba(16, 185, 129, 0.12)",
    textColor: "#047857",
    icon: CircleDollarSign,
    unit: "MAD",
    targetColor: "#F59E0B",
    realizedColor: "#10B981",
    gradientFrom: "#10B981",
    gradientTo: "#34D399",
    glowColor: "rgba(16, 185, 129, 0.25)"
  },
  leads: {
    title: "Leads convertis",
    color: "#3B82F6",
    bgColor: "rgba(59, 130, 246, 0.12)",
    textColor: "#1D4ED8",
    icon: Users,
    unit: "Leads",
    targetColor: "#F59E0B",
    realizedColor: "#3B82F6",
    gradientFrom: "#3B82F6",
    gradientTo: "#60A5FA",
    glowColor: "rgba(59, 130, 246, 0.25)"
  },
  meetings: {
    title: "Rendez-vous",
    color: "#8B5CF6",
    bgColor: "rgba(139, 92, 246, 0.12)",
    textColor: "#6D28D9",
    icon: CalendarDays,
    unit: "Rendez-vous",
    targetColor: "#F59E0B",
    realizedColor: "#8B5CF6",
    gradientFrom: "#8B5CF6",
    gradientTo: "#A78BFA",
    glowColor: "rgba(139, 92, 246, 0.25)"
  }
};

const ICON_MAP = {
  CircleDollarSign, Users, CalendarDays, TrendingUp, UserPlus, Phone, Target, Activity
};

const buildTypeFromApi = (apiType) => {
  const color = apiType.color || '#3B82F6';
  return {
    title: apiType.name,
    color,
    bgColor: `${color}1F`,
    textColor: color,
    icon: ICON_MAP[apiType.icon] || Target,
    unit: apiType.unit || '',
    targetColor: '#F59E0B',
    realizedColor: color,
    gradientFrom: color,
    gradientTo: `${color}88`,
    glowColor: `${color}40`,
  };
};

let typeConfig = { ...typeConfigFallback };

const formatValue = (type, value, types) => {
  const parsed = Number(value) || 0;
  const cfg = (types || typeConfig)[type];
  if (cfg) {
    return `${parsed.toLocaleString('fr-FR')} ${cfg.unit}`;
  }
  return `${parsed}`;
};

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 shadow-xl rounded-lg px-3.5 py-2.5 border border-slate-200 dark:border-slate-700/50" style={{ minWidth: 160 }}>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">{label}</p>
        {[...payload].reverse().map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-6 py-0.5">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs text-slate-600 dark:text-slate-300">{entry.name}</span>
            </div>
            <span className="text-xs font-semibold text-slate-900 dark:text-white font-mono">
              {typeof entry.value === 'number' ? entry.value.toLocaleString('fr-FR') : entry.value}
              {unit === 'MAD' ? ' MAD' : ''}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// ==================== MODAL DE CRÉATION/MODIFICATION ====================
const ObjectiveModal = ({ isOpen, onClose, onSuccess, objectiveToEdit = null, typeConfig: propTypes }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const isEditMode = !!objectiveToEdit;
  const activeTypes = propTypes || typeConfig;
  
  const [formData, setFormData] = useState({
    title: '',
    type: 'revenue',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    description: '',
    target_amount: '',
    bonus_percent: '',
    assigned_users: []
  });

  useEffect(() => {
    if (isOpen) {
      import('../services/userService').then(m => m.getUsers().then(res => setUsers(res.data || [])).catch(() => {}));
      if (objectiveToEdit) {
        setFormData({
          title: objectiveToEdit.title || '',
          type: objectiveToEdit.type || 'revenue',
          start_date: objectiveToEdit.start_date?.split('T')[0] || new Date().toISOString().split('T')[0],
          end_date: objectiveToEdit.end_date?.split('T')[0] || new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
          description: objectiveToEdit.description || '',
          target_amount: objectiveToEdit.target_amount?.toString() || '',
          bonus_percent: objectiveToEdit.bonus_percent?.toString() || '',
          assigned_users: objectiveToEdit.users?.map(u => u.id) || []
        });
        setStep(1);
      }
    }
  }, [objectiveToEdit, isOpen]);

  const handleNext = () => {
    if (step === 1) {
      if (!formData.title.trim()) {
        setError('Le titre est requis');
        return;
      }
      if (!formData.start_date || !formData.end_date) {
        setError('Les dates sont requises');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (!formData.target_amount || parseFloat(formData.target_amount) <= 0) {
        setError('Le montant cible est requis');
        return;
      }
      setError('');
      setStep(3);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        target_amount: parseFloat(formData.target_amount),
        start_date: formData.start_date,
        end_date: formData.end_date,
        ...(formData.bonus_percent && { bonus_percent: parseInt(formData.bonus_percent) }),
        assigned_users: formData.assigned_users
      };

      if (isEditMode && objectiveToEdit?.id) {
        await updateObjective(objectiveToEdit.id, payload);
      } else {
        await createObjective(payload);
      }
      
      onSuccess();
      onClose();
      setStep(1);
      setFormData({
        title: '',
        type: 'revenue',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
        description: '',
        target_amount: '',
        bonus_percent: '',
        assigned_users: []
      });
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentConfig = activeTypes[formData.type];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl shadow-amber-500/5 max-w-md w-full transform transition-all duration-300 scale-100 border border-gray-200 dark:border-slate-700/50 animate-slideUp">
        <div className="p-6 border-b border-gray-200 dark:border-slate-300/50">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {isEditMode ? 'Modifier l\'objectif' : 'Nouvel objectif'}
            </h2>
            <button onClick={onClose} className="p-2 rounded-xl text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200">
              <X className="h-5 w-5" />
            </button>
          </div>
          {!isEditMode && (
            <div className="flex mt-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                    step >= i ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 shadow-lg shadow-amber-500/20' : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500'
                  }`}>
                    {step > i ? <Check className="h-4 w-4" /> : i}
                  </div>
                  {i < 3 && <div className={`flex-1 h-0.5 mx-2 transition-all duration-300 ${step > i ? 'bg-gradient-to-r from-amber-400 to-yellow-500' : 'bg-slate-700'}`} />}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-slate-300 mb-2">Titre</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all duration-200"
                  placeholder="Ex: Objectif Mai 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-slate-300 mb-2">Type</label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(activeTypes).map(([type, config]) => {
                    const Icon = config.icon;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, type })}
                        className={`p-3 rounded-xl border text-center transition-all duration-200 ${
                          formData.type === type 
                            ? 'border-amber-500/50 bg-amber-500/10 shadow-lg scale-105' 
                            : 'border-gray-200 dark:border-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600/50 hover:bg-gray-100 dark:hover:bg-gray-100 dark:hover:bg-gray-100 dark:bg-slate-800/50'
                        }`}
                      >
                        <Icon className={`h-5 w-5 mx-auto mb-2 transition-colors ${formData.type === type ? 'text-amber-400' : 'text-gray-400 dark:text-slate-500'}`} />
                        <p className={`text-xs ${formData.type === type ? 'text-amber-400 font-semibold' : 'text-gray-500 dark:text-slate-400'}`}>{config.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-2">Début</label>
                  <input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-4 py-2.5 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm text-gray-800 dark:text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 mb-2">Fin</label>
                  <input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-4 py-2.5 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm text-gray-800 dark:text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-slate-300 mb-2">Description</label>
                <textarea rows="2" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-2.5 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl resize-none text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" placeholder="Description..." />
              </div>
              {/* Assignation d'un membre - select */}
              <div className="pt-4 border-t border-gray-200 dark:border-slate-700/50">
                <label className="block text-sm font-semibold text-gray-600 dark:text-slate-300 mb-2">
                  <UserPlus className="w-4 h-4 inline mr-1.5" />
                  Assigner à un membre
                </label>
                <select
                  value={formData.assigned_users[0] || ''}
                  onChange={(e) => setFormData({ ...formData, assigned_users: e.target.value ? [parseInt(e.target.value)] : [] })}
                  className="w-full px-4 py-2.5 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm text-gray-800 dark:text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all appearance-none cursor-pointer"
                >
                  <option value="">Sélectionner un membre...</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-slate-300 mb-2">Objectif ({currentConfig.unit})</label>
                <input type="number" value={formData.target_amount} onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })} className="w-full px-4 py-2.5 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-slate-300 mb-2">Bonus (%)</label>
                <input type="number" value={formData.bonus_percent} onChange={(e) => setFormData({ ...formData, bonus_percent: e.target.value })} className="w-full px-4 py-2.5 bg-gray-100 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" placeholder="10" />
              </div>
            </div>
          )}

          {(step === 3) && (
            <div className="bg-gray-100 dark:bg-slate-800/50 rounded-xl p-5 space-y-3 text-sm border border-gray-200 dark:border-slate-700/50">
              <div className="flex justify-between items-center"><span className="text-gray-500 dark:text-slate-400">Titre</span><span className="font-semibold text-gray-800 dark:text-slate-200">{formData.title}</span></div>
              <div className="flex justify-between items-center"><span className="text-gray-500 dark:text-slate-400">Type</span><span className="font-semibold text-gray-800 dark:text-slate-200">{currentConfig.title}</span></div>
              <div className="flex justify-between items-center"><span className="text-gray-500 dark:text-slate-400">Période</span><span className="font-semibold text-gray-800 dark:text-slate-200">{new Date(formData.start_date).toLocaleDateString('fr-FR')} → {new Date(formData.end_date).toLocaleDateString('fr-FR')}</span></div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-slate-700/50"><span className="text-gray-500 dark:text-slate-400">Cible</span><span className="font-bold text-emerald-400 text-lg">{parseFloat(formData.target_amount || 0).toLocaleString('fr-FR')} {currentConfig.unit}</span></div>
              {formData.bonus_percent && <div className="flex justify-between items-center"><span className="text-gray-500 dark:text-slate-400">Bonus</span><span className="font-semibold text-amber-400">{formData.bonus_percent}%</span></div>}
              {formData.assigned_users.length > 0 && (
                <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-slate-700/50">
                  <span className="text-gray-500 dark:text-slate-400">Membres</span>
                  <span className="font-semibold text-gray-800 dark:text-slate-200">{formData.assigned_users.length} assigné{formData.assigned_users.length > 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-6 mt-2 border-t border-gray-200 dark:border-slate-700/50">
            {!isEditMode && step > 1 && (
              <button onClick={() => { setStep(step - 1); setError(''); }} className="px-6 py-2.5 border border-gray-200 dark:border-slate-700/50 rounded-xl text-gray-600 dark:text-slate-300 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200">
                Précédent
              </button>
            )}
            {!isEditMode && step < 3 ? (
              <button onClick={handleNext} className="flex-1 px-6 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-amber-500/20 transition-all duration-200">
                Suivant
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="flex-1 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-emerald-500/20 transition-all duration-200 disabled:opacity-50">
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : (isEditMode ? 'Mettre à jour' : 'Créer l\'objectif')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== MODAL DE CONFIRMATION SUPPRESSION ====================
const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, objectiveTitle, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-100 border border-gray-200 dark:border-slate-700/50 animate-slideUp">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Confirmer la suppression</h2>
          </div>
        </div>
        <div className="p-6">
          <p className="text-gray-600 dark:text-slate-300">
            Êtes-vous sûr de vouloir supprimer l'objectif <span className="font-semibold text-gray-900 dark:text-white">"{objectiveTitle}"</span> ?
          </p>
          <p className="text-sm text-gray-400 dark:text-slate-500 mt-2">Cette action est irréversible.</p>
          
          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-2.5 border border-gray-200 dark:border-slate-700/50 rounded-xl text-gray-600 dark:text-slate-300 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200"
            >
              Annuler
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-red-500/20 transition-all duration-200 disabled:opacity-50"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : 'Supprimer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== TABLEAU DES OBJECTIFS AVEC ICÔNES MODERNES ====================

const SortIcon = ({ field, sortField, sortDirection }) => {
  if (sortField !== field) return <ChevronDown className="h-3 w-3 opacity-30" />;
  return sortDirection === "asc" 
    ? <ChevronDown className="h-3 w-3" />
    : <ChevronDown className="h-3 w-3 rotate-180" />;
};

const ObjectivesTable = ({ 
  objectives, 
  loading, 
  onEdit, 
  onDelete, 
  onSelectObjective,
  selectedId 
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortField, setSortField] = useState("title");
  const [sortDirection, setSortDirection] = useState("asc");

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredAndSortedObjectives = objectives
    .filter(obj => {
      const matchesSearch = obj.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === "all" || obj.type === filterType;
      const matchesStatus = filterStatus === "all" || obj.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (sortField === "progress") {
        aVal = a.target_amount > 0 ? (a.current_amount / a.target_amount) * 100 : 0;
        bVal = b.target_amount > 0 ? (b.current_amount / b.target_amount) * 100 : 0;
      }
      
      if (sortField === "start_date" || sortField === "end_date") {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      
      if (typeof aVal === "string") {
        return sortDirection === "asc" 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    });

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-emerald-500/15 text-emerald-400';
      case 'in_progress': return 'bg-blue-500/15 text-blue-400';
      case 'pending': return 'bg-amber-500/15 text-amber-400';
      default: return 'bg-slate-500/15 text-gray-500 dark:text-slate-400';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'completed': return 'Terminé';
      case 'in_progress': return 'En cours';
      case 'pending': return 'En attente';
      default: return status;
    }
  };

  const getProgressGradient = (progress) => {
    if (progress >= 80) return 'from-emerald-400 to-emerald-500';
    if (progress >= 50) return 'from-amber-400 to-amber-500';
    return 'from-red-400 to-red-500';
  };

  return (
    <div className="bg-white dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-slate-700/50 overflow-hidden animate-fadeIn shadow-lg">
      <div className="p-5 border-b border-gray-200 dark:border-slate-700/50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <LayoutGrid className="h-5 w-5 text-slate-900" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Tous les objectifs
              </h3>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                {filteredAndSortedObjectives.length} objectif(s) trouvé(s)
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full sm:w-64 bg-gray-100 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm text-gray-600 dark:text-slate-300 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 bg-gray-100 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm text-gray-600 dark:text-slate-300 focus:outline-none focus:border-amber-500/50 transition-all cursor-pointer"
              >
                <option value="all">Tous les types</option>
                <option value="revenue">Chiffre d'affaires</option>
                <option value="leads">Leads convertis</option>
                <option value="meetings">Rendez-vous</option>
              </select>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 bg-gray-100 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm text-gray-600 dark:text-slate-300 focus:outline-none focus:border-amber-500/50 transition-all cursor-pointer"
              >
                <option value="all">Tous statuts</option>
                <option value="pending">En attente</option>
                <option value="in_progress">En cours</option>
                <option value="completed">Terminé</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-100 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700/50">
              <th className="px-4 py-3 text-left cursor-pointer group" onClick={() => handleSort("title")}>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <Target className="h-4 w-4 text-amber-400" />
                  Objectif
                  <SortIcon field="title" sortField={sortField} sortDirection={sortDirection} />
                </div>
              </th>
              
              <th className="px-4 py-3 text-left cursor-pointer group" onClick={() => handleSort("type")}>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <LayoutGrid className="h-4 w-4 text-blue-400" />
                  Type
                  <SortIcon field="type" sortField={sortField} sortDirection={sortDirection} />
                </div>
              </th>
              
              <th className="px-4 py-3 text-left cursor-pointer group" onClick={() => handleSort("target_amount")}>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <CircleDollarSign className="h-4 w-4 text-emerald-400" />
                  Cible
                  <SortIcon field="target_amount" sortField={sortField} sortDirection={sortDirection} />
                </div>
              </th>
              
              <th className="px-4 py-3 text-left cursor-pointer group" onClick={() => handleSort("current_amount")}>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <TrendingUp className="h-4 w-4 text-green-400" />
                  Réalisé
                  <SortIcon field="current_amount" sortField={sortField} sortDirection={sortDirection} />
                </div>
              </th>
              
              <th className="px-4 py-3 text-left cursor-pointer group" onClick={() => handleSort("progress")}>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <Gauge className="h-4 w-4 text-orange-400" />
                  Progression
                  <SortIcon field="progress" sortField={sortField} sortDirection={sortDirection} />
                </div>
              </th>
              
              <th className="px-4 py-3 text-left cursor-pointer group" onClick={() => handleSort("start_date")}>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <CalendarDays className="h-4 w-4 text-indigo-400" />
                  Période
                  <SortIcon field="start_date" sortField={sortField} sortDirection={sortDirection} />
                </div>
              </th>
              
              <th className="px-4 py-3 text-left cursor-pointer group" onClick={() => handleSort("status")}>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <Activity className="h-4 w-4 text-gray-500 dark:text-slate-400" />
                  Statut
                  <SortIcon field="status" sortField={sortField} sortDirection={sortDirection} />
                </div>
              </th>
              
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                <div className="flex items-center justify-center gap-2">
                  <MoreHorizontal className="h-4 w-4" />
                  Actions
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-slate-700/30">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-slate-700/50 rounded w-32"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-slate-700/50 rounded w-20"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-slate-700/50 rounded w-24"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-slate-700/50 rounded w-20"></div></td>
                  <td className="px-4 py-3"><div className="h-2 bg-gray-200 dark:bg-slate-700/50 rounded w-32"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-slate-700/50 rounded w-24"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-slate-700/50 rounded w-16"></div></td>
                  <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-slate-700/50 rounded w-16"></div></td>
                </tr>
              ))
            ) : filteredAndSortedObjectives.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="h-16 w-16 rounded-full bg-gray-200 dark:bg-slate-700/50 flex items-center justify-center mb-4">
                      <Target className="h-8 w-8 text-gray-400 dark:text-slate-500" />
                    </div>
                    <p className="text-gray-500 dark:text-slate-400 font-medium">Aucun objectif trouvé</p>
                    <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">Essayez de modifier vos filtres</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredAndSortedObjectives.map((objective) => {
                const config = typeConfig[objective.type];
                const Icon = config?.icon || Target;
                const progress = objective.target_amount > 0 
                  ? Math.min(Math.round((objective.current_amount / objective.target_amount) * 100), 100)
                  : 0;
                const isSelected = selectedId === objective.id;
                const progressGradient = getProgressGradient(progress);
                
                return (
                  <tr 
                    key={objective.id} 
                    className={`group transition-all duration-200 cursor-pointer ${
                      isSelected ? 'bg-amber-500/5 border-l-2 border-l-amber-400' : 'hover:bg-gray-100 dark:hover:bg-slate-700/20'
                    }`}
                    onClick={() => onSelectObjective(objective)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                          isSelected ? 'bg-amber-500/20 scale-105' : 'bg-gray-200 dark:bg-slate-700/50 group-hover:scale-105'
                        }`}>
                          <Icon className={`h-4 w-4 ${isSelected ? 'text-amber-400' : 'text-gray-500 dark:text-slate-400'}`} />
                        </div>
                        <div>
                          <span className={`font-semibold text-sm ${isSelected ? 'text-amber-300' : 'text-gray-800 dark:text-slate-200'}`}>
                            {objective.title}
                          </span>
                          {isSelected && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/15 text-amber-400">
                                Sélectionné
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-slate-300">
                        {config?.title}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <CircleDollarSign className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="font-semibold text-gray-800 dark:text-slate-200 text-sm">
                          {formatValue(objective.type, objective.target_amount)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="h-3.5 w-3.5 text-green-400" />
                        <span className="text-gray-600 dark:text-slate-300 text-sm">
                          {formatValue(objective.type, objective.current_amount)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-gray-200 dark:bg-slate-700/50 rounded-full overflow-hidden max-w-24">
                          <div 
                            className={`h-full rounded-full bg-gradient-to-r ${progressGradient} transition-all duration-700`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className={`text-xs font-medium ${
                          progress >= 80 ? 'text-emerald-400' : 
                          progress >= 50 ? 'text-amber-400' : 
                          'text-red-400'
                        }`}>
                          {progress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
                        <CalendarDays className="h-3.5 w-3.5 text-indigo-400" />
                        <span className="whitespace-nowrap">
                          {new Date(objective.start_date).toLocaleDateString('fr-FR')}
                        </span>
                        <span className="text-gray-300 dark:text-slate-600">→</span>
                        <span className="whitespace-nowrap">
                          {new Date(objective.end_date).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(objective.status)}`}>
                        {objective.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {objective.status === 'in_progress' && <TrendingUp className="h-3.5 w-3.5" />}
                        {objective.status === 'pending' && <Clock className="h-3.5 w-3.5" />}
                        {getStatusText(objective.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); onEdit(objective); }}
                          className="p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 transition-all duration-200"
                          title="Modifier"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); onDelete(objective); }}
                          className="p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
                          title="Supprimer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filteredAndSortedObjectives.length > 0 && (
        <div className="px-4 py-3 border-t border-gray-200 dark:border-slate-700/50 bg-gray-50 dark:bg-slate-900/20">
          <div className="flex items-center justify-between text-xs text-gray-400 dark:text-slate-500">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Affichage de {filteredAndSortedObjectives.length} objectif(s)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== COMPOSANTS DES GRAPHIQUES CORRIGÉS ====================
const LineChartComponent = ({ data, config }) => {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 10 }}>
        <CartesianGrid 
          stroke="#E2E8F0" 
          strokeDasharray="3 3" 
          vertical={false}
          horizontal={true}
        />
        <XAxis
          dataKey="period"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 500 }}
          dy={10}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 500 }}
          dx={-8}
          tickFormatter={(v) => {
            if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M';
            if (v >= 1000) return (v / 1000).toFixed(0) + 'k';
            return v;
          }}
        />
        <Tooltip
          content={<CustomTooltip unit={config?.unit} />}
          cursor={{ stroke: '#CBD5E1', strokeWidth: 1 }}
        />
        <Line
          type="monotone"
          dataKey="target"
          name="Objectif"
          stroke={config.targetColor}
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={false}
          activeDot={{ r: 5, fill: config.targetColor }}
        />
        <Line
          type="monotone"
          dataKey="realized"
          name="Réalisé"
          stroke={config.realizedColor}
          strokeWidth={3}
          dot={{ r: 5, fill: config.realizedColor, stroke: '#fff', strokeWidth: 2 }}
          activeDot={{ r: 7, fill: config.realizedColor, stroke: '#fff', strokeWidth: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

const BarChartComponent = ({ data, config }) => {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top: 15, right: 25, left: 5, bottom: 5 }}>
        <CartesianGrid 
          stroke="#E2E8F0" 
          strokeDasharray="3 3" 
          vertical={false}
          horizontal={true}
        />
        <XAxis 
          dataKey="period" 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fill: '#94A3B8' }}
          dy={8}
        />
        <YAxis 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fill: '#94A3B8' }}
          dx={-8}
          tickFormatter={(value) => {
            if (value >= 1000000) return (value / 1000000).toFixed(0) + 'M';
            if (value >= 1000) return (value / 1000).toFixed(0) + 'k';
            return value;
          }}
        />
        <Tooltip 
          content={<CustomTooltip unit={config?.unit} />}
          cursor={{ fill: 'rgba(0,0,0,0.05)' }}
        />
        <Legend 
          verticalAlign="top" 
          height={40}
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span className="text-xs font-medium text-gray-600 dark:text-slate-300">{value}</span>}
        />
        <Bar 
          dataKey="realized" 
          name="Réalisé" 
          fill={config.realizedColor} 
          radius={[6, 6, 0, 0]} 
          barSize={35}
          animationDuration={1500}
        />
        <Bar 
          dataKey="target" 
          name="Objectif" 
          fill={config.targetColor} 
          radius={[6, 6, 0, 0]} 
          barSize={35}
          animationDuration={1500}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

const DonutChartComponent = ({ realized, target, config }) => {
  const progressPercent = target > 0 ? Math.min((realized / target) * 100, 100) : 0;
  const remainingPercent = 100 - progressPercent;
  
  const data = [
    { name: 'Réalisé', value: realized, percent: progressPercent, color: config.realizedColor },
    { name: 'Restant', value: Math.max(target - realized, 0), percent: remainingPercent, color: '#E2E8F0' }
  ].filter(item => item.value > 0);

  const formatValueForDonut = (value) => {
    if (config.unit === 'MAD') {
      if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
      if (value >= 1000) return (value / 1000).toFixed(0) + 'K';
      return value;
    }
    return value;
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative cursor-pointer transition-all duration-500 hover:scale-105">
        <ResponsiveContainer width={220} height={220}>
          <RePieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </RePieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-900 dark:text-white">{Math.round(progressPercent)}%</span>
          <span className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Progression</span>
        </div>
      </div>
      <div className="flex gap-4 mt-4">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-200 dark:bg-slate-700/50 backdrop-blur-sm">
          <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: config.realizedColor }}></div>
          <span className="text-xs text-gray-600 dark:text-slate-300">Réalisé: <span className="font-semibold">{formatValueForDonut(realized)}</span></span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-200 dark:bg-slate-700/50 backdrop-blur-sm">
          <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: config.targetColor }}></div>
          <span className="text-xs text-gray-600 dark:text-slate-300">Objectif: <span className="font-semibold">{formatValueForDonut(target)}</span></span>
        </div>
      </div>
    </div>
  );
};

const EvolutionChart = ({ data, type, loading, dateRange, selectedChartType, onChartTypeChange, realizedTotal, targetTotal }) => {
  const config = typeConfig[type || 'revenue'];
  const [localChartType, setLocalChartType] = useState(selectedChartType || 'line');

  const handleChartTypeChange = (type) => {
    setLocalChartType(type);
    onChartTypeChange(type);
  };

  const renderChart = () => {
    if (loading) {
      return (
        <div className="h-72 flex flex-col items-center justify-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 border-3 border-slate-600 rounded-full"></div>
            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-amber-400 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-500 dark:text-slate-400 text-sm">Chargement...</p>
        </div>
      );
    }
    
    if (localChartType === 'donut') {
      return (
        <div className="h-72 flex items-center justify-center">
          <DonutChartComponent 
            realized={realizedTotal || 0} 
            target={targetTotal || 100} 
            config={config}
          />
        </div>
      );
    }
    
    if (!data || data.length === 0) {
      return (
        <div className="h-72 flex flex-col items-center justify-center gap-3">
          <div className="h-14 w-14 rounded-full bg-gray-200 dark:bg-slate-700/50 flex items-center justify-center">
            <Activity className="h-7 w-7 text-gray-400 dark:text-slate-500" />
          </div>
          <p className="text-gray-500 dark:text-slate-400 text-sm">Aucune donnée</p>
        </div>
      );
    }

    if (localChartType === 'line') {
      return <LineChartComponent data={data} config={config} />;
    }
    
    if (localChartType === 'bar') {
      return <BarChartComponent data={data} config={config} />;
    }
    
    return <LineChartComponent data={data} config={config} />;
  };

  return (
    <div className="bg-white dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-slate-700/50 transition-all duration-500 overflow-hidden group shadow-lg">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-slate-700/50">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Évolution</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              {dateRange?.label || 'Suivi'} • {config.title}
            </p>
          </div>
          <div className="flex gap-1 bg-gray-200 dark:bg-slate-700/50 rounded-lg p-0.5">
            <button 
              onClick={() => handleChartTypeChange('line')} 
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                localChartType === 'line' 
                  ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-sm ring-1 ring-gray-300 dark:ring-slate-600' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700/30'
              }`}
            >
              <LineChartIcon className="h-3.5 w-3.5" />
              Lignes
            </button>
            <button 
              onClick={() => handleChartTypeChange('bar')} 
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                localChartType === 'bar' 
                  ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-sm ring-1 ring-gray-300 dark:ring-slate-600' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700/30'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Barres
            </button>
            <button 
              onClick={() => handleChartTypeChange('donut')} 
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                localChartType === 'donut' 
                  ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-sm ring-1 ring-gray-300 dark:ring-slate-600' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700/30'
              }`}
            >
              <PieChart className="h-3.5 w-3.5" />
              Synthèse
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-4">
        {renderChart()}
      </div>
    </div>
  );
};

// ==================== 3 CARTES OBJECTIFS ====================
const ThreeObjectiveCards = ({ objectivesList, loading, selectedObjectiveId }) => {
  
  const getObjectiveData = (type) => {
    if (selectedObjectiveId) {
      const selected = objectivesList.find(obj => obj.id === selectedObjectiveId);
      if (selected && selected.type === type) {
        return {
          target: selected.target_amount || 0,
          current: selected.current_amount || 0,
          progress: selected.target_amount > 0 ? Math.round((selected.current_amount / selected.target_amount) * 100) : 0
        };
      }
    }
    
    const objective = objectivesList.find(obj => obj.type === type);
    return {
      target: objective?.target_amount || 0,
      current: objective?.current_amount || 0,
      progress: objective?.target_amount > 0 ? Math.round((objective.current_amount / objective.target_amount) * 100) : 0
    };
  };
  
  const revenueData = getObjectiveData('revenue');
  const leadsData = getObjectiveData('leads');
  const meetingsData = getObjectiveData('meetings');

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {[1,2,3].map(i => (
          <div key={i} className="bg-gray-100 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-slate-700/50 p-5 animate-pulse">
            <div className="h-32 bg-gray-200 dark:bg-slate-700/50 rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Chiffre d'affaires",
      type: "revenue",
      icon: CircleDollarSign,
      gradient: "from-emerald-400 to-emerald-500",
      glow: "shadow-emerald-500/20",
      borderColor: "border-emerald-500/20",
      bgClass: "bg-emerald-500/10",
      textColor: "text-emerald-400",
      data: revenueData,
      unit: "MAD",
    },
    {
      title: "Leads convertis",
      type: "leads",
      icon: Users,
      gradient: "from-blue-400 to-blue-500",
      glow: "shadow-blue-500/20",
      borderColor: "border-blue-500/20",
      bgClass: "bg-blue-500/10",
      textColor: "text-blue-400",
      data: leadsData,
      unit: "Leads",
    },
    {
      title: "Rendez-vous",
      type: "meetings",
      icon: CalendarDays,
      gradient: "from-purple-400 to-purple-500",
      glow: "shadow-purple-500/20",
      borderColor: "border-purple-500/20",
      bgClass: "bg-purple-500/10",
      textColor: "text-purple-400",
      data: meetingsData,
      unit: "Rendez-vous",
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        const data = card.data;
        const remaining = Math.max(data.target - data.current, 0);
        const hasData = data.target > 0;
        
        return (
          <div key={idx} className={`group bg-white dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border ${card.borderColor} hover:border-opacity-50 transition-all duration-500 hover:-translate-y-1 overflow-hidden cursor-pointer shadow-lg hover:shadow-xl ${card.glow}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/5 to-transparent rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="p-5 relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} shadow-lg transition-transform group-hover:scale-110 duration-300`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">{card.title}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className={`px-2 py-0.5 rounded-full ${card.bgClass}`}>
                        <span className={`text-xs font-medium ${card.textColor}`}>
                          {hasData ? `${data.target.toLocaleString()} ${card.unit}` : 'Aucun objectif'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <Sparkles className="h-3.5 w-3.5 text-amber-400/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <div className="mb-3">
                <p className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {hasData ? (
                    card.unit === "MAD" ? data.current.toLocaleString() + " MAD" : data.current + " " + card.unit
                  ) : (
                    "0 " + card.unit
                  )}
                </p>
                {hasData && (
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${
                      data.progress >= 80 ? 'bg-emerald-500/15 text-emerald-400' : 
                      data.progress >= 50 ? 'bg-amber-500/15 text-amber-400' : 
                      'bg-red-500/15 text-red-400'
                    }`}>
                      <ArrowUpRight className="h-3 w-3" />
                      <span className="text-xs font-medium">{data.progress}%</span>
                    </div>
                    <span className="text-xs text-gray-400 dark:text-slate-500">
                      Reste {remaining.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
              {hasData && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400 dark:text-slate-500">Progression</span>
                    <span className="font-semibold text-gray-600 dark:text-slate-300">{data.progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-slate-700/50 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${card.gradient} transition-all duration-700 group-hover:opacity-90`} 
                      style={{ width: `${Math.min(data.progress, 100)}%` }} 
                    />
                  </div>
                </div>
              )}
              {!hasData && (
                <div className="text-center py-3">
                  <p className="text-xs text-gray-400 dark:text-slate-500">Aucun objectif</p>
                  <button 
                    onClick={() => {
                      const event = new CustomEvent('openObjectiveModal', { detail: { type: card.type } });
                      window.dispatchEvent(event);
                    }}
                    className="mt-1.5 text-xs text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    + Créer
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ==================== TOP CONTRIBUTEURS ====================
const TopContributors = ({ contributors, objectiveTitle, loading }) => {
  return (
    <div className="bg-white dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-slate-700/50 transition-all duration-500 overflow-hidden group shadow-lg">
      <div className="p-4 border-b border-gray-200 dark:border-slate-700/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Top leads contributeurs
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              {objectiveTitle ? objectiveTitle : 'Meilleures performances'}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/20 transition-transform group-hover:scale-110 duration-300">
            <Trophy className="h-4 w-4 text-slate-900" />
          </div>
        </div>
      </div>
      <div className="p-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-200 dark:bg-slate-700/50 rounded-full animate-pulse"></div>
                  <div className="h-8 w-28 bg-gray-200 dark:bg-slate-700/50 rounded animate-pulse"></div>
                </div>
                <div className="h-5 w-16 bg-gray-200 dark:bg-slate-700/50 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        ) : !contributors || contributors.length === 0 ? (
          <div className="text-center py-8">
            <div className="h-12 w-12 rounded-full bg-gray-200 dark:bg-slate-700/50 flex items-center justify-center mx-auto mb-3">
              <Users className="h-6 w-6 text-gray-400 dark:text-slate-500" />
            </div>
            <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Aucun contributeur</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Aucun lead converti</p>
          </div>
        ) : (
          <div className="space-y-2">
            {contributors.slice(0, 5).map((contributor, index) => {
              const medals = {
                0: { icon: Trophy, bg: "from-amber-400 to-yellow-500" },
                1: { icon: Award, bg: "from-slate-400 to-slate-500" },
                2: { icon: Award, bg: "from-orange-400 to-orange-500" }
              };
              const MedalIcon = medals[index]?.icon;
              return (
                <div key={contributor.id || index} className="flex items-center justify-between group/item hover:bg-gray-100 dark:hover:bg-slate-700/30 p-2 rounded-lg transition-all duration-300 cursor-pointer hover:translate-x-0.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      index === 0 ? `bg-gradient-to-br ${medals[0].bg}` : 
                      index === 1 ? `bg-gradient-to-br ${medals[1].bg}` : 
                      index === 2 ? `bg-gradient-to-br ${medals[2].bg}` : 
                      'bg-gray-200 dark:bg-slate-700/50 text-gray-500 dark:text-slate-400'
                    } text-white shadow-sm`}>
                      {index < 3 && MedalIcon ? <MedalIcon className="h-3 w-3" /> : index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{contributor.name}</p>
                      {contributor.converted_at && (
                        <p className="text-xs text-gray-400 dark:text-slate-500">
                          {new Date(contributor.converted_at).toLocaleDateString('fr-FR')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      {formatValue('revenue', contributor.revenue)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== COMPOSANT PRINCIPAL ====================
export default function Objectives() {
  const [activeObjective, setActiveObjective] = useState(null);
  const [activeObjectiveDetails, setActiveObjectiveDetails] = useState(null);
  const [evolutionData, setEvolutionData] = useState([]);
  const [topContributors, setTopContributors] = useState([]);
  const [objectivesList, setObjectivesList] = useState([]);
  const [loadingObjectiveData, setLoadingObjectiveData] = useState(false);
  const [loadingObjectivesList, setLoadingObjectivesList] = useState(false);
  const [dateFilter, setDateFilter] = useState("month");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [chartType, setChartType] = useState("line");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showObjectiveDetails, setShowObjectiveDetails] = useState(false);
  const [selectedObjective, setSelectedObjective] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [currentDateRange, setCurrentDateRange] = useState({ start_date: '', end_date: '', label: '' });
  const [dynamicTypes, setDynamicTypes] = useState(null);

  const getDateRange = useCallback(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    let start_date, end_date, label;
    
    if (dateFilter === "week") {
      const firstDay = new Date(now);
      firstDay.setDate(now.getDate() - now.getDay());
      const lastDay = new Date(firstDay);
      lastDay.setDate(firstDay.getDate() + 6);
      start_date = firstDay.toISOString().split("T")[0];
      end_date = lastDay.toISOString().split("T")[0];
      label = `Semaine du ${firstDay.getDate()} au ${lastDay.getDate()} ${lastDay.toLocaleString('fr-FR', { month: 'short' })}`;
    } else if (dateFilter === "year") {
      start_date = `${year}-01-01`;
      end_date = `${year}-12-31`;
      label = `Année ${year}`;
    } else {
      start_date = `${year}-${String(month+1).padStart(2,'0')}-01`;
      end_date = `${year}-${String(month+1).padStart(2,'0')}-${new Date(year, month + 1, 0).getDate()}`;
      label = `${new Date(year, month).toLocaleString('fr-FR', { month: 'long', year: 'numeric' })}`;
    }
    return { start_date, end_date, label };
  }, [dateFilter]);

  useEffect(() => {
    setCurrentDateRange(getDateRange());
  }, [dateFilter, getDateRange]);

  const loadObjectivesList = useCallback(async () => {
    setLoadingObjectivesList(true);
    try {
      const response = await getObjectives({ per_page: 100 });
      const list = response.data.data.data || [];
      setObjectivesList(list);
      if (list.length > 0 && !activeObjective) setActiveObjective(list[0]);
      else if (list.length === 0) setActiveObjective(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingObjectivesList(false);
    }
  }, [activeObjective]);

  const loadActiveObjectiveData = useCallback(async () => {
    if (!activeObjective?.id) return;
    setLoadingObjectiveData(true);
    try {
      const detailResponse = await getObjectiveDetails(activeObjective.id);
      setActiveObjectiveDetails(detailResponse.data.data);
      
      const granularity = dateFilter === 'week' ? 'day' : dateFilter === 'year' ? 'month' : 'week';
      const evolutionResponse = await getObjectiveEvolution({
        objective_id: activeObjective.id,
        start_date: currentDateRange.start_date,
        end_date: currentDateRange.end_date,
        granularity,
      });
      setEvolutionData((evolutionResponse.data.data || []).map(item => ({
        period: item.period,
        target: item.target,
        realized: item.realized
      })));
      
      const statsResponse = await getObjectiveStats({
        objective_id: activeObjective.id,
        start_date: currentDateRange.start_date,
        end_date: currentDateRange.end_date
      });
      
      setTopContributors(statsResponse.data.data?.top_contributors || []);
      
    } catch (err) {
      console.error("Erreur chargement données objectif:", err);
    } finally {
      setLoadingObjectiveData(false);
    }
  }, [activeObjective, currentDateRange, dateFilter]);

  const refreshActiveObjective = useCallback(async () => {
    if (!activeObjective?.id) return;
    try {
      await refreshSingleObjective(activeObjective.id);
      await loadActiveObjectiveData();
      await loadObjectivesList();
    } catch (err) {
      console.error(err);
    }
  }, [activeObjective, loadActiveObjectiveData, loadObjectivesList]);

  const handleEditObjective = (objective) => {
    setSelectedObjective(objective);
    setShowEditModal(true);
  };

  const handleDeleteObjective = (objective) => {
    setSelectedObjective(objective);
    setShowDeleteModal(true);
  };

  const confirmDeleteObjective = async () => {
    if (!selectedObjective?.id) return;
    setDeleting(true);
    try {
      await deleteObjective(selectedObjective.id);
      await loadObjectivesList();
      if (activeObjective?.id === selectedObjective.id) {
        const newList = objectivesList.filter(obj => obj.id !== selectedObjective.id);
        setActiveObjective(newList[0] || null);
      }
      setShowDeleteModal(false);
      setSelectedObjective(null);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const handleObjectiveSuccess = async () => {
    await loadObjectivesList();
    await refreshActiveObjective();
  };

  const handleSelectObjectiveFromTable = (objective) => {
    setActiveObjective(objective);
    setShowObjectiveDetails(true);
  };

  const handleBackToList = () => {
    setShowObjectiveDetails(false);
  };

  useEffect(() => {
    loadObjectivesList();
    import('../services/objectiveTypeService').then(m =>
      m.getObjectiveTypes().then(res => {
        const list = res.data?.data || [];
        if (list.length > 0) {
          const mapped = {};
          list.forEach(t => { mapped[t.key] = buildTypeFromApi(t); });
          typeConfig = { ...typeConfigFallback, ...mapped };
          setDynamicTypes(mapped);
        }
      }).catch(() => {})
    );
  }, [loadObjectivesList]);

  useEffect(() => {
    if (activeObjective && currentDateRange.start_date) {
      loadActiveObjectiveData();
    }
  }, [activeObjective, currentDateRange, loadActiveObjectiveData]);

  useEffect(() => {
    const handleOpenModal = () => {
      setShowCreateModal(true);
    };
    window.addEventListener('openObjectiveModal', handleOpenModal);
    return () => window.removeEventListener('openObjectiveModal', handleOpenModal);
  }, []);

  useEffect(() => {
    const refreshData = () => {
      refreshActiveObjective();
    };
    window.addEventListener('leadUpdated', refreshData);
    window.addEventListener('leadCreated', refreshData);
    window.addEventListener('objectiveDataChanged', refreshData);
    return () => {
      window.removeEventListener('leadUpdated', refreshData);
      window.removeEventListener('leadCreated', refreshData);
      window.removeEventListener('objectiveDataChanged', refreshData);
    };
  }, [refreshActiveObjective]);

  const realizedTotal = activeObjectiveDetails?.current_amount || 0;
  const targetTotal = activeObjectiveDetails?.target_amount || 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-amber-500/10 to-yellow-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-gradient-to-tr from-blue-500/10 to-indigo-500/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-amber-400/5 to-transparent rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="animate-fadeIn">
            <div className="flex items-center gap-3 mb-1">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/20 flex items-center justify-center">
                <Target className="h-5 w-5 text-slate-900" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                Objectifs  {activeObjective?.title || "Objectif"}
              </h1>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 ml-14">Suivi des performances en temps réel</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={refreshActiveObjective} 
              className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 dark:bg-slate-800/80 dark:backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700/80 hover:text-gray-900 dark:hover:text-white hover:border-gray-300 dark:hover:border-slate-600/50 transition-all duration-300 group"
            >
              <RefreshCw className="h-3.5 w-3.5 text-gray-400 dark:text-slate-500 group-hover:rotate-180 transition-transform duration-500" />
              Actualiser
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowDatePicker(!showDatePicker)} 
                className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 dark:bg-slate-800/80 dark:backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700/80 hover:text-gray-900 dark:hover:text-white hover:border-gray-300 dark:hover:border-slate-600/50 transition-all duration-300"
              >
                <CalendarDays className="h-3.5 w-3.5 text-gray-400 dark:text-slate-500" />
                <span className="text-sm">{currentDateRange.label}</span>
                <ChevronDown className="h-3 w-3 text-gray-400 dark:text-slate-500 transition-transform duration-300" />
              </button>
              {showDatePicker && (
                <div className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 dark:backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700/50 p-1 z-20 min-w-[150px] animate-slideDown">
                  {['week', 'month', 'year'].map((filter) => (
                    <button 
                      key={filter} 
                      onClick={() => { setDateFilter(filter); setShowDatePicker(false); }} 
                      className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700/50 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
                    >
                      {filter === 'week' ? 'Cette semaine' : filter === 'month' ? 'Ce mois' : 'Cette année'}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button 
              onClick={() => setShowCreateModal(true)} 
              className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-amber-500/20 transition-all duration-300 hover:scale-105"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Nouvel objectif
            </button>
          </div>
        </div>

        {showObjectiveDetails ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {activeObjective?.title || "Objectif"}
                </h2>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Vue détaillée de l'objectif sélectionné
                </p>
              </div>
              <button
                onClick={handleBackToList}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-slate-800/80 dark:backdrop-blur-sm border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700/80 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour à la liste
              </button>
            </div>

            <ThreeObjectiveCards 
              objectivesList={objectivesList}
              loading={loadingObjectivesList}
              selectedObjectiveId={activeObjective?.id}
            />

            <div className="grid gap-5 lg:grid-cols-2">
              <EvolutionChart 
                data={evolutionData}
                type={activeObjective?.type}
                loading={loadingObjectiveData}
                dateRange={currentDateRange}
                selectedChartType={chartType}
                onChartTypeChange={setChartType}
                realizedTotal={realizedTotal}
                targetTotal={targetTotal}
              />

              <div className="space-y-5">
                <TopContributors 
                  contributors={topContributors}
                  objectiveTitle={activeObjective?.title}
                  loading={loadingObjectiveData}
                />
              </div>
            </div>
          </div>
        ) : (
          <ObjectivesTable 
            objectives={objectivesList}
            loading={loadingObjectivesList}
            onEdit={handleEditObjective}
            onDelete={handleDeleteObjective}
            onSelectObjective={handleSelectObjectiveFromTable}
            selectedId={activeObjective?.id}
          />
        )}
      </div>

      {/* Modals */}
      <ObjectiveModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleObjectiveSuccess}
        objectiveToEdit={null}
        typeConfig={dynamicTypes}
      />

      <ObjectiveModal 
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedObjective(null);
        }}
        onSuccess={handleObjectiveSuccess}
        objectiveToEdit={selectedObjective}
        typeConfig={dynamicTypes}
      />

      <DeleteConfirmModal 
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedObjective(null);
        }}
        onConfirm={confirmDeleteObjective}
        objectiveTitle={selectedObjective?.title || ''}
        loading={deleting}
      />

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.5s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}