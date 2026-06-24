import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  Search,
  User
} from "lucide-react";
import { 
  getObjectiveStats, 
  getObjectiveEvolution, 
  createObjective, 
  updateObjective,
  deleteObjective,
  getObjectives, 
  getObjectiveDetails,
  getObjectiveContributions,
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
  if (type === 'revenue') {
    return `${parsed.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`;
  }
  return `${Math.round(parsed)}`;
};

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    const item = payload[0]?.payload;
    const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }) : null;
    const dateRange = item?.startDate && item?.endDate
      ? `${formatDate(item.startDate)} → ${formatDate(item.endDate)}`
      : null;
    return (
      <div className="bg-white dark:bg-slate-900 shadow-xl rounded-lg px-3.5 py-2.5 border border-slate-200 dark:border-slate-700/50" style={{ minWidth: 160 }}>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</p>
        {dateRange && (
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-2">{dateRange}</p>
        )}
        {[...payload].reverse().map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-6 py-0.5">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs text-slate-600 dark:text-slate-300">{entry.name}</span>
            </div>
            <span className="text-xs font-semibold text-slate-900 dark:text-white font-mono">
              {formatValue(unit === 'MAD' ? 'revenue' : null, entry.value)}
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
  const [userSearch, setUserSearch] = useState('');
  const isEditMode = !!objectiveToEdit;
  const activeTypes = propTypes || typeConfig;
  
  const [formData, setFormData] = useState({
    title: '',
    type: 'revenue',
    mode: 'individual',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    description: '',
    target_amount: '',
    bonus_percent: '',
    assigned_users: []
  });

  useEffect(() => {
    if (isOpen) {
      import('../services/userService').then(m => m.getUsers().then(res => setUsers(res.data?.data || res.data || [])).catch(() => {}));
      if (objectiveToEdit) {
        setFormData({
          title: objectiveToEdit.title || '',
          type: objectiveToEdit.type || 'revenue',
          mode: objectiveToEdit.mode || 'individual',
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
      if (formData.mode === 'individual' && formData.assigned_users.length !== 1) {
        setError('Sélectionnez exactement un membre pour un objectif individuel');
        return;
      }
      if (formData.mode === 'team' && formData.assigned_users.length < 1) {
        setError('Sélectionnez au moins un membre pour un objectif d\'équipe');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (!formData.target_amount || parseFloat(formData.target_amount) <= 0) {
        setError('La valeur cible est requise');
        return;
      }
      setError('');
      setStep(3);
    }
  };

  const toggleUser = (userId) => {
    setFormData(prev => {
      const exists = prev.assigned_users.includes(userId);
      return {
        ...prev,
        assigned_users: exists
          ? prev.assigned_users.filter(id => id !== userId)
          : [...prev.assigned_users, userId]
      };
    });
  };

  const getSelectedUserNames = () => {
    return formData.assigned_users
      .map(id => users.find(u => u.id === id))
      .filter(Boolean)
      .map(u => u.name || u.email);
  };

  const getMemberSummary = () => {
    if (formData.mode === 'individual') {
      const name = getSelectedUserNames()[0];
      return name ? `Objectif individuel pour ${name}` : 'Objectif individuel';
    }
    const count = formData.assigned_users.length;
    return `Objectif d'équipe pour ${count} membre${count > 1 ? 's' : ''}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        mode: formData.mode,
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
        mode: 'individual',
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
  if (!currentConfig) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl shadow-amber-500/5 max-w-lg w-full transform transition-all duration-300 scale-100 border border-gray-200 dark:border-slate-700/50 animate-slideUp max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-gray-200 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {isEditMode ? 'Modifier l\'objectif' : 'Nouvel objectif'}
            </h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200">
              <X className="h-4 w-4" />
            </button>
          </div>
          {!isEditMode && (
            <div className="flex items-center mt-4 gap-2">
              <span className="text-[10px] font-medium text-slate-400 mr-1">Étape {step} sur 3</span>
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center flex-1">
                  <div className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${step >= i ? 'bg-gradient-to-r from-amber-400 to-yellow-500' : 'bg-gray-200 dark:bg-slate-700'}`} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="px-6 py-5 overflow-y-auto flex-1">
          {error && (
            <div className="mb-3 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              {/* Titre */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Titre</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-lg text-sm text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all duration-200"
                  placeholder="Ex: Objectif Juin 2026"
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(activeTypes).map(([type, config]) => {
                    const Icon = config.icon;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, type })}
                        className={`py-2.5 px-2 rounded-lg border text-center transition-all duration-200 ${
                          formData.type === type
                            ? 'border-amber-500/50 bg-amber-500/10 shadow-md'
                            : 'border-gray-200 dark:border-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600/50 bg-white dark:bg-slate-800/50'
                        }`}
                      >
                        <Icon className={`h-4 w-4 mx-auto mb-1 transition-colors ${formData.type === type ? 'text-amber-400' : 'text-gray-400 dark:text-slate-500'}`} />
                        <p className={`text-[10px] leading-tight ${formData.type === type ? 'text-amber-500 font-semibold' : 'text-gray-500 dark:text-slate-400'}`}>{config.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mode de l'objectif */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Mode de l'objectif</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, mode: 'individual', assigned_users: formData.assigned_users.slice(0, 1) })}
                    className={`group relative py-3 px-2 rounded-lg border text-center transition-all duration-200 ${
                      formData.mode === 'individual'
                        ? 'border-blue-500/50 bg-blue-500/10 shadow-md'
                        : 'border-gray-200 dark:border-slate-700/50 hover:border-blue-300 dark:hover:border-blue-600/50 bg-white dark:bg-slate-800/50'
                    }`}
                  >
                    {formData.mode === 'individual' && (
                      <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                        <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                      </div>
                    )}
                    <User className={`h-5 w-5 mx-auto mb-1 transition-colors ${formData.mode === 'individual' ? 'text-blue-400' : 'text-gray-400 dark:text-slate-500 group-hover:text-blue-400'}`} />
                    <p className={`text-[10px] leading-tight font-semibold ${formData.mode === 'individual' ? 'text-blue-500' : 'text-gray-500 dark:text-slate-400'}`}>Individuel</p>
                    <p className="text-[9px] text-gray-400 dark:text-slate-500 mt-0.5">1 membre</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, mode: 'team' })}
                    className={`group relative py-3 px-2 rounded-lg border text-center transition-all duration-200 ${
                      formData.mode === 'team'
                        ? 'border-purple-500/50 bg-purple-500/10 shadow-md'
                        : 'border-gray-200 dark:border-slate-700/50 hover:border-purple-300 dark:hover:border-purple-600/50 bg-white dark:bg-slate-800/50'
                    }`}
                  >
                    {formData.mode === 'team' && (
                      <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                        <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                      </div>
                    )}
                    <Users className={`h-5 w-5 mx-auto mb-1 transition-colors ${formData.mode === 'team' ? 'text-purple-400' : 'text-gray-400 dark:text-slate-500 group-hover:text-purple-400'}`} />
                    <p className={`text-[10px] leading-tight font-semibold ${formData.mode === 'team' ? 'text-purple-500' : 'text-gray-500 dark:text-slate-400'}`}>Équipe</p>
                    <p className="text-[9px] text-gray-400 dark:text-slate-500 mt-0.5">Plusieurs membres</p>
                  </button>
                </div>
              </div>

              {/* Dates — same row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Début</label>
                  <input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-lg text-sm text-gray-800 dark:text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Fin</label>
                  <input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-lg text-sm text-gray-800 dark:text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Description</label>
                <textarea rows="2" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-lg resize-none text-sm text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" placeholder="Description..." />
              </div>

              {/* Sélection des membres */}
              <div className="pt-3 border-t border-gray-200 dark:border-slate-700/50">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2">
                  {formData.mode === 'team' ? (
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-purple-400" />
                      Membres de l'équipe
                      {formData.assigned_users.length > 0 && (
                        <span className="px-1.5 py-0.5 bg-purple-500/15 text-purple-400 rounded-full text-[9px] font-bold">
                          {formData.assigned_users.length}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-blue-400" />
                      Membre assigné
                    </span>
                  )}
                </label>

                {/* Mode Individuel : select dropdown */}
                {formData.mode === 'individual' && (
                  <select
                    value={formData.assigned_users[0] || ''}
                    onChange={(e) => setFormData({ ...formData, assigned_users: e.target.value ? [parseInt(e.target.value)] : [] })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-lg text-sm text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Sélectionner un membre...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name || u.email}
                      </option>
                    ))}
                  </select>
                )}

                {/* Mode Équipe : cards multi-select avec recherche */}
                {formData.mode === 'team' && (
                  <>
                    <div className="relative mb-2">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Rechercher un membre..."
                        className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-lg text-sm text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all"
                      />
                    </div>

                    <div className="max-h-44 overflow-y-auto space-y-1.5 custom-scrollbar">
                      {users.filter(u => (u.name || u.email || '').toLowerCase().includes(userSearch.toLowerCase())).length === 0 ? (
                        <p className="text-center text-xs text-gray-400 dark:text-slate-500 py-3">Aucun membre trouvé</p>
                      ) : (
                        users.filter(u => (u.name || u.email || '').toLowerCase().includes(userSearch.toLowerCase())).map((u) => {
                          const isSelected = formData.assigned_users.includes(u.id);
                          return (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => toggleUser(u.id)}
                              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-all duration-200 ${
                                isSelected
                                  ? 'border-purple-500/50 bg-purple-500/10 shadow-sm'
                                  : 'border-gray-200 dark:border-slate-700/50 hover:border-purple-300 dark:hover:border-purple-600/50 bg-white dark:bg-slate-800/50'
                              }`}
                            >
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 transition-all ${
                                isSelected
                                  ? 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white'
                                  : 'bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-slate-400'
                              }`}>
                                {(u.name || u.email || "U").charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`font-medium truncate text-xs ${isSelected ? 'text-purple-300 dark:text-purple-300' : 'text-gray-700 dark:text-slate-300'}`}>
                                  {u.name || u.email}
                                </p>
                                {u.name && <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate">{u.email}</p>}
                              </div>
                              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                isSelected ? 'border-purple-500 bg-purple-500' : 'border-gray-300 dark:border-slate-600'
                              }`}>
                                {isSelected && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>

                    {formData.assigned_users.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-gray-200 dark:border-slate-700/50 flex items-center gap-1.5 flex-wrap">
                        {formData.assigned_users.map(id => {
                          const u = users.find(user => user.id === id);
                          return u ? (
                            <span key={id} className="inline-flex items-center gap-1 px-2 py-1 bg-purple-500/10 text-purple-400 rounded-full text-[10px] font-semibold border border-purple-500/20">
                              {u.name || u.email}
                              <button type="button" onClick={() => toggleUser(u.id)} className="hover:text-purple-200 transition-colors">
                                <X className="h-2.5 w-2.5" />
                              </button>
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {/* Cible */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Cible ({currentConfig.unit})</label>
                <input type="number" value={formData.target_amount} onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })} className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-lg text-sm text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all" placeholder="0" />
                {formData.mode === 'team' && formData.assigned_users.length > 0 && formData.target_amount && (
                  <div className="mt-2 p-2.5 bg-purple-500/5 border border-purple-500/20 rounded-lg">
                    <p className="text-[10px] text-purple-400 font-semibold mb-0.5">Répartition par membre</p>
                    <p className="text-xs text-purple-300 dark:text-purple-300 font-bold">
                      {parseFloat(formData.target_amount / formData.assigned_users.length).toLocaleString('fr-FR')} {currentConfig.unit}
                      <span className="text-purple-400/60 font-normal ml-1">/ membre ({formData.assigned_users.length} membres)</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Bonus */}
             
            </div>
          )}

          {(step === 3) && (
            <div className="space-y-3 text-sm">
              {/* Member summary banner */}
              <div className={`p-3 rounded-lg border ${
                formData.mode === 'team'
                  ? 'bg-purple-500/5 border-purple-500/20'
                  : 'bg-blue-500/5 border-blue-500/20'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    formData.mode === 'team'
                      ? 'bg-gradient-to-br from-purple-500 to-indigo-600'
                      : 'bg-gradient-to-br from-blue-500 to-blue-600'
                  }`}>
                    {formData.mode === 'team'
                      ? <Users className="h-4 w-4 text-white" />
                      : <User className="h-4 w-4 text-white" />
                    }
                  </div>
                  <div>
                    <p className={`text-xs font-bold ${formData.mode === 'team' ? 'text-purple-300 dark:text-purple-300' : 'text-blue-300 dark:text-blue-300'}`}>
                      {getMemberSummary()}
                    </p>
                    {formData.mode === 'team' && formData.assigned_users.length > 0 && (
                      <p className="text-[10px] text-purple-400/60 mt-0.5">
                        {getSelectedUserNames().join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2.5">
                <div className="flex justify-between items-center py-1.5"><span className="text-slate-400 text-xs">Titre</span><span className="font-semibold text-gray-800 dark:text-slate-200">{formData.title}</span></div>
                <div className="flex justify-between items-center py-1.5"><span className="text-slate-400 text-xs">Type</span><span className="font-semibold text-gray-800 dark:text-slate-200">{currentConfig.title}</span></div>
                <div className="flex justify-between items-center py-1.5"><span className="text-slate-400 text-xs">Période</span><span className="font-semibold text-gray-800 dark:text-slate-200">{new Date(formData.start_date).toLocaleDateString('fr-FR')} → {new Date(formData.end_date).toLocaleDateString('fr-FR')}</span></div>
                <div className="flex justify-between items-center py-1.5 border-t border-gray-200 dark:border-slate-700/50 pt-2"><span className="text-slate-400 text-xs">Cible</span><span className="font-bold text-emerald-400 text-lg">{formData.type === 'revenue' ? `${parseFloat(formData.target_amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD` : Math.round(parseFloat(formData.target_amount || 0))} {formData.type !== 'revenue' && currentConfig.unit}</span></div>
                {formData.bonus_percent && <div className="flex justify-between items-center py-1.5"><span className="text-slate-400 text-xs">Bonus</span><span className="font-semibold text-amber-400">{formData.bonus_percent}%</span></div>}
                {formData.mode === 'team' && formData.assigned_users.length > 0 && (
                  <div className="flex justify-between items-center py-1.5 border-t border-gray-200 dark:border-slate-700/50 pt-2">
                    <span className="text-slate-400 text-xs">Répartition</span>
                    <span className="font-semibold text-purple-400">
                      {parseFloat(formData.target_amount / formData.assigned_users.length).toLocaleString('fr-FR')} {currentConfig.unit} / membre
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-slate-700/50 flex gap-3">
          {!isEditMode && step > 1 && (
            <button onClick={() => { setStep(step - 1); setError(''); }} className="px-4 py-2 border border-gray-200 dark:border-slate-700/50 rounded-lg text-gray-600 dark:text-slate-300 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200">
              Précédent
            </button>
          )}
          {!isEditMode && step < 3 ? (
            <button onClick={handleNext} className="flex-1 px-4 py-2 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 rounded-lg text-sm font-bold hover:shadow-lg hover:shadow-amber-500/20 transition-all duration-200">
              Suivant
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg text-sm font-bold hover:shadow-lg hover:shadow-emerald-500/20 transition-all duration-200 disabled:opacity-50">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : (isEditMode ? 'Mettre à jour' : 'Créer l\'objectif')}
            </button>
          )}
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
      case 'achieved': return 'bg-emerald-500/15 text-emerald-400';
      case 'completed': return 'bg-emerald-500/15 text-emerald-400';
      case 'in_progress': return 'bg-blue-500/15 text-blue-400';
      case 'pending': return 'bg-amber-500/15 text-amber-400';
      case 'at_risk': return 'bg-orange-500/15 text-orange-400';
      case 'late': return 'bg-red-500/15 text-red-400';
      default: return 'bg-slate-500/15 text-gray-500 dark:text-slate-400';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'achieved': return 'Atteint';
      case 'completed': return 'Terminé';
      case 'in_progress': return 'En cours';
      case 'pending': return 'En attente';
      case 'at_risk': return 'À risque';
      case 'late': return 'En retard';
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
                <option value="calls">Appels</option>
              </select>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 bg-gray-100 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700/50 rounded-xl text-sm text-gray-600 dark:text-slate-300 focus:outline-none focus:border-amber-500/50 transition-all cursor-pointer"
              >
                <option value="all">Tous statuts</option>
                <option value="pending">En attente</option>
                <option value="in_progress">En cours</option>
                <option value="achieved">Atteint</option>
                <option value="at_risk">À risque</option>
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

const DonutChartComponent = ({ realized, target, config, objectiveType }) => {
  const progressPercent = target > 0 ? Math.min((realized / target) * 100, 100) : 0;
  const remainingPercent = 100 - progressPercent;
  
  const data = [
    { name: 'Réalisé', value: realized, percent: progressPercent, color: config.realizedColor },
    { name: 'Restant', value: Math.max(target - realized, 0), percent: remainingPercent, color: '#E2E8F0' }
  ].filter(item => item.value > 0);

  const formatValueForDonut = (value) => {
    if (objectiveType === 'revenue') {
      if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M MAD';
      if (value >= 1000) return (value / 1000).toFixed(0) + 'K MAD';
      return `${Number(value).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`;
    }
    return Math.round(Number(value));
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

const EvolutionChart = ({ data, type, loading, dateRange, selectedChartType, onChartTypeChange, realizedTotal, targetTotal, objectiveId }) => {
  const navigate = useNavigate();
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
            objectiveType={type}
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
          <button
            onClick={() => navigate(`/objectifs/${objectiveId}/evolution`)}
            className="p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all duration-200"
            title="Voir en détail"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <div className="p-4">
        {renderChart()}
      </div>
    </div>
  );
};

// ==================== 3 CARTES OBJECTIFS ====================
const ProgressionGlobale = ({ objectivesList, loading, selectedObjectiveId, objectiveDetails }) => {
  const objective = objectivesList.find(obj => obj.id === selectedObjectiveId) || null;
  const details = objectiveDetails || {};
  const currentAmount = details.current_amount ?? objective?.current_amount ?? 0;
  const targetAmount = details.target_amount ?? objective?.target_amount ?? 0;
  const progress = targetAmount > 0 ? Math.min(Math.round((currentAmount / targetAmount) * 100), 100) : 0;
  const remaining = Math.max(targetAmount - currentAmount, 0);
  const config = objective ? typeConfig[objective.type] : null;
  const unitLabel = config?.unit || '';
  const Icon = config?.icon || Target;

  const formatAmount = (type, val) => {
    if (type === 'revenue') return `${Number(val || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`;
    return Math.round(Number(val || 0));
  };

  const displayCurrent = objective?.type === 'calls'
    ? `${Math.round(Number(currentAmount))}/${Math.round(Number(targetAmount))}`
    : formatAmount(objective?.type, currentAmount);
  const displayTarget = formatAmount(objective?.type, targetAmount);
  const displayRemaining = formatAmount(objective?.type, remaining);

  const startDateFormatted = objective
    ? new Date(objective.start_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';
  const endDateFormatted = objective
    ? new Date(objective.end_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  if (loading) {
    return (
      <div className="mb-8 bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm overflow-hidden animate-pulse">
        <div className="flex flex-col lg:flex-row items-stretch">
          <div className="flex items-center justify-center px-8 py-8 lg:py-0 lg:px-10">
            <div className="w-36 h-36 rounded-full bg-gray-200 dark:bg-slate-700/50"></div>
          </div>
          <div className="flex-1 px-8 py-8">
            <div className="h-12 bg-gray-200 dark:bg-slate-700/50 rounded-lg w-48 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!objective) {
    return null;
  }

  return (
    <div className="mb-8 bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm overflow-hidden animate-slideUp">
      <div className="flex flex-col lg:flex-row items-stretch">

        {/* Gauche — Progress Ring */}
        <div className="flex items-center justify-center px-8 py-8 lg:py-0 lg:px-10 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 lg:border-r border-slate-100 dark:border-slate-700/50">
          <div className="relative w-36 h-36 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#f1f5f9" strokeWidth="10" className="dark:stroke-slate-700" />
              <circle
                cx="60" cy="60" r="50" fill="none"
                stroke={config?.realizedColor || '#3B82F6'}
                strokeWidth="10" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 50}
                strokeDashoffset={2 * Math.PI * 50 * (1 - Math.min(progress / 100, 1))}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-900 dark:text-white">{progress}%</span>
              <span className="text-[10px] font-medium text-slate-400 mt-0.5">réalisé</span>
            </div>
          </div>
        </div>

        {/* Centre — Valeur principale */}
        <div className="flex flex-col items-center justify-center px-8 py-8 lg:py-0 lg:px-10 lg:border-r border-slate-100 dark:border-slate-700/50">
          <div className="text-center">
            <div className="flex items-baseline gap-1.5 justify-center">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{currentAmount}</span>
              <span className="text-xl font-semibold text-slate-300">/</span>
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{targetAmount}</span>
            </div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
              {unitLabel ? `${unitLabel.toLowerCase()} réalisés` : 'réalisés'}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Objectif mensuel</p>
          </div>
        </div>

        {/* Droite — Statistiques */}
        <div className="flex flex-col justify-center gap-4 px-8 py-7 lg:py-0 lg:px-10 lg:border-r border-slate-100 dark:border-slate-700/50">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50">
              <Target className="h-4 w-4 text-orange-500" />
            </span>
            <div>
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Objectif</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{formatAmount(objective.type, targetAmount)} {objective.type !== 'revenue' && unitLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </span>
            <div>
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Réalisé</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{displayCurrent} {objective.type !== 'revenue' && objective.type !== 'calls' && unitLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50">
              <AlertTriangle className="h-4 w-4 text-violet-500" />
            </span>
            <div>
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Reste à faire</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{displayRemaining} {objective.type !== 'revenue' && objective.type !== 'calls' && unitLabel}</p>
            </div>
          </div>
        </div>

        {/* Extrême droite — Info objectif */}
        <div className="flex items-center gap-4 px-8 py-7 lg:py-0 lg:px-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg shadow-indigo-500/25 flex-shrink-0">
            <Target className="h-6 w-6 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Objectif du mois</p>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{objective.title}</p>
            {objective.description && (
              <p className="text-xs text-slate-400 truncate mt-0.5">{objective.description}</p>
            )}
            <p className="text-[11px] text-slate-400 mt-1">
              {startDateFormatted} → {endDateFormatted}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

// ==================== TOP CONTRIBUTEURS ====================
const TopContributors = ({ contributors, objectiveTitle, loading, objective, contributions }) => {
  const isTeam = objective?.mode === 'team';
  const hasContributions = isTeam && contributions.length > 0;
  const teamMembersWithZero = isTeam && objective?.users?.length > 0 && contributions.length === 0;

  const getUnitLabel = () => {
    switch (objective?.type) {
      case 'calls': return 'appels';
      case 'meetings': return 'rdv';
      case 'leads': return 'leads';
      case 'revenue': return 'MAD';
      default: return 'actions';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-slate-700/50 transition-all duration-500 overflow-hidden group shadow-lg">
      <div className="p-4 border-b border-gray-200 dark:border-slate-700/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Top contributeurs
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
        ) : hasContributions ? (
          <div className="space-y-2">
            {contributions.slice(0, 3).map((member, index) => {
              const medals = ['🥇', '🥈', '🥉'];
              return (
                <div key={member.user_id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700/30 transition-all duration-300">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{medals[index] || '—'}</span>
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                      {(member.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{member.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      {member.current_amount.toLocaleString('fr-FR')} {getUnitLabel()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : teamMembersWithZero ? (
          <div className="space-y-2">
            {objective.users.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-2 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-lg opacity-30">—</span>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-xs font-bold">
                    {(u.name || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{u.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-400 bg-gray-100 dark:bg-slate-700/50 px-2 py-0.5 rounded-full">
                    0 {getUnitLabel()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="h-12 w-12 rounded-full bg-gray-200 dark:bg-slate-700/50 flex items-center justify-center mx-auto mb-3">
              <Users className="h-6 w-6 text-gray-400 dark:text-slate-500" />
            </div>
            <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Aucun contributeur</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Aucune donnée disponible</p>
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
  const [contributions, setContributions] = useState([]);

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
      const details = detailResponse.data.data;
      setActiveObjectiveDetails(details);
      
      const objStart = details.start_date || activeObjective.start_date;
      const objEnd = details.end_date || activeObjective.end_date;
      const granularity = dateFilter === 'week' ? 'day' : dateFilter === 'year' ? 'month' : 'week';
      const evolutionResponse = await getObjectiveEvolution({
        objective_id: activeObjective.id,
        start_date: objStart,
        end_date: objEnd,
        granularity,
      });
      const evoData = evolutionResponse.data.data;
      const evoList = Array.isArray(evoData) ? evoData : (evoData?.evolution || []);
      setEvolutionData(evoList.map(item => ({
        period: item.period,
        target: item.target,
        realized: item.realized,
        overflow: item.overflow || 0,
        startDate: item.start_date,
        endDate: item.end_date,
      })));
      
      const statsResponse = await getObjectiveStats({
        objective_id: activeObjective.id,
        type: activeObjective.type,
        start_date: objStart,
        end_date: objEnd,
      });
      
      setTopContributors(statsResponse.data.data?.top_contributors || []);

      if (details.mode === 'team') {
        try {
          const contribRes = await getObjectiveContributions(activeObjective.id);
          setContributions(contribRes.data.data?.contributions || []);
        } catch (e) {
          console.error('Erreur chargement contributions:', e);
          setContributions([]);
        }
      } else {
        setContributions([]);
      }
      
    } catch (err) {
      console.error("Erreur chargement données objectif:", err);
    } finally {
      setLoadingObjectiveData(false);
    }
  }, [activeObjective, dateFilter]);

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
          setDynamicTypes({ ...typeConfigFallback, ...mapped });
        }
      }).catch(() => {})
    );
  }, [loadObjectivesList]);

  useEffect(() => {
    if (activeObjective) {
      loadActiveObjectiveData();
    }
  }, [activeObjective, loadActiveObjectiveData]);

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

            <ProgressionGlobale 
              objectivesList={objectivesList}
              loading={loadingObjectivesList}
              selectedObjectiveId={activeObjective?.id}
              objectiveDetails={activeObjectiveDetails}
            />

            {/* ===== Team mode: Membres de l'équipe ===== */}
            {activeObjectiveDetails?.mode === 'team' && activeObjectiveDetails?.users?.length > 0 && (
              <div className="bg-white dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-slate-700/50 shadow-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-200 dark:border-slate-700/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Users className="h-4 w-4 text-purple-500" />
                        Membres de l'équipe
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                        Membres affectés à cet objectif
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-500/10 text-purple-500 rounded-full text-xs font-semibold">
                      <Users className="h-3 w-3" />
                      {activeObjectiveDetails.users.length}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex flex-wrap gap-3">
                    {activeObjectiveDetails.users.map((u) => (
                      <div key={u.id} className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-gradient-to-r from-slate-50/50 to-white dark:from-slate-800/50 dark:to-slate-900/50 border border-slate-100 dark:border-slate-700/50 hover:shadow-md transition-all">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {(u.name || u.email || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white text-xs truncate">{u.name}</p>
                          <p className="text-[10px] text-gray-500 dark:text-slate-400 truncate">{u.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[10px] text-gray-400 dark:text-slate-500 text-center">
                    {activeObjectiveDetails.users.length} membre{activeObjectiveDetails.users.length > 1 ? 's' : ''} affecté{activeObjectiveDetails.users.length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            )}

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
                objectiveId={activeObjective?.id}
              />

              {/* Individual mode: Responsable de l'objectif replaces Top contributeurs */}
              {activeObjectiveDetails?.mode === 'individual' && activeObjectiveDetails?.users?.length > 0 ? (
                <div className="bg-white dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-slate-700/50 shadow-lg overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-200 dark:border-slate-700/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <User className="h-4 w-4 text-blue-500" />
                          Responsable de l'objectif
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                          Membre assigné à cet objectif
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    {(() => {
                      const user = activeObjectiveDetails.users[0];
                      const obj = activeObjectiveDetails;
                      const progressVal = obj.target_amount > 0 ? Math.min(Math.round((obj.current_amount / obj.target_amount) * 100), 100) : 0;
                      const progressColor = progressVal >= 80 ? 'text-emerald-400' : progressVal >= 50 ? 'text-amber-400' : 'text-red-400';
                      const progressBg = progressVal >= 80 ? 'from-emerald-400 to-emerald-500' : progressVal >= 50 ? 'from-amber-400 to-amber-500' : 'from-red-400 to-red-500';

                      return (
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-blue-50/50 to-white dark:from-blue-500/5 dark:to-slate-900/50 border border-blue-100 dark:border-blue-500/20 hover:shadow-md transition-all">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-lg shadow-blue-500/25">
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{user.email}</p>
                          </div>
                          <div className="flex items-center gap-5 flex-shrink-0">
                            <div className="text-right">
                              <p className="text-[10px] text-gray-400 dark:text-slate-500 mb-0.5">Réalisé</p>
                              <p className="font-bold text-gray-900 dark:text-white text-sm">{obj.current_amount?.toLocaleString('fr-FR') || 0}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-gray-400 dark:text-slate-500 mb-0.5">Objectif</p>
                              <p className="font-semibold text-gray-600 dark:text-slate-300 text-sm">{obj.target_amount?.toLocaleString('fr-FR') || 0}</p>
                            </div>
                            <div className="w-24">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] text-gray-400 dark:text-slate-500">Progression</span>
                                <span className={`text-[10px] font-bold ${progressColor}`}>{progressVal}%</span>
                              </div>
                              <div className="h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full bg-gradient-to-r ${progressBg} transition-all duration-700`} style={{ width: `${progressVal}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ) : (
                /* Team mode or fallback: Top contributeurs */
                <TopContributors 
                  contributors={topContributors}
                  objectiveTitle={activeObjective?.title}
                  loading={loadingObjectiveData}
                  objective={activeObjectiveDetails}
                  contributions={contributions}
                />
              )}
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

      <style>{`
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
