import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { Card, CardContent } from "../components/ui/card";
import {
  PlusCircle,
  CalendarDays,
  DollarSign,
  Users,
  Target,
  Phone,
  UserPlus,
  ChevronDown,
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
  BarChart3,
  LineChart as LineChartIcon,
  Maximize2,
  Minimize2,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  Award,
  Star,
  Trophy,
  X,
  Check,
  Activity,
  TrendingUp as TrendingUpIcon
} from "lucide-react";
import { 
  getObjectiveStats, 
  getObjectiveEvolution, 
  createObjective, 
  refreshAllObjectives, 
  getObjectives, 
  getObjectiveDetails,
  refreshSingleObjective
} from "../services/objectiveService";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  ReferenceLine
} from 'recharts';

// Configuration des types d'objectifs
const typeConfig = {
  revenue: {
    title: "Chiffre d'affaires",
    color: "from-emerald-500 to-emerald-600",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-600",
    icon: DollarSign,
    unit: "MAD",
    targetColor: "#10B981",
    realizedColor: "#059669"
  },
  leads: {
    title: "Leads convertis",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50",
    textColor: "text-blue-600",
    icon: Users,
    unit: "Leads",
    targetColor: "#3B82F6",
    realizedColor: "#2563EB"
  },
  meetings: {
    title: "Rendez-vous",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-50",
    textColor: "text-purple-600",
    icon: CalendarDays,
    unit: "Rendez-vous",
    targetColor: "#8B5CF6",
    realizedColor: "#7C3AED"
  }
};

// Tooltip personnalisé
const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white rounded-lg shadow-lg border border-slate-200 p-3 min-w-[180px]">
        <p className="text-xs font-bold text-slate-700 mb-2 pb-1 border-b border-slate-100">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-3 text-xs py-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-600">{entry.name}</span>
            </div>
            <span className="font-bold text-slate-800">
              {typeof entry.value === 'number' ? entry.value.toLocaleString('fr-FR') : entry.value} {unit === 'MAD' ? 'MAD' : unit === 'Leads' ? 'leads' : unit === 'Rendez-vous' ? 'rdv' : ''}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const formatValue = (type, value) => {
  const parsed = Number(value) || 0;
  if (type === "revenue") {
    return new Intl.NumberFormat("fr-FR").format(parsed) + " MAD";
  }
  if (type === "leads") {
    return `${parsed} Leads`;
  }
  if (type === "meetings") {
    return `${parsed} Rendez-vous`;
  }
  return `${parsed}`;
};

const getStatusBadge = (status) => {
  switch (status) {
    case 'achieved':
      return { label: 'ATTEINT', className: 'bg-emerald-100 text-emerald-700' };
    case 'in_progress':
      return { label: 'EN COURS', className: 'bg-blue-100 text-blue-700' };
    default:
      return { label: 'EN ATTENTE', className: 'bg-slate-100 text-slate-600' };
  }
};

// Modal Component for creating objectives
const CreateObjectiveModal = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    type: 'revenue',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    description: '',
    target_amount: '',
    bonus_percent: ''
  });

  const handleNext = () => {
    if (step === 1) {
      if (!formData.title.trim()) {
        setError('Le titre de l\'objectif est requis');
        return;
      }
      if (!formData.start_date || !formData.end_date) {
        setError('Les dates de début et de fin sont requises');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (!formData.target_amount || parseFloat(formData.target_amount) <= 0) {
        setError('Le montant cible est requis et doit être supérieur à 0');
        return;
      }
      setError('');
      setStep(3);
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
    setError('');
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    const payload = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      target_amount: parseFloat(formData.target_amount),
      start_date: formData.start_date,
      end_date: formData.end_date,
    };

    if (formData.bonus_percent) {
      payload.bonus_percent = parseInt(formData.bonus_percent);
    }

    try {
      await createObjective(payload);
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
        bonus_percent: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentConfig = typeConfig[formData.type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Nouvel objectif</h2>
            <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
              <X className="h-5 w-5 text-slate-500" />
            </button>
          </div>
          <div className="flex mt-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= i ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  {step > i ? <Check className="h-4 w-4" /> : i}
                </div>
                {i < 3 && <div className={`flex-1 h-0.5 mx-2 ${step > i ? 'bg-blue-600' : 'bg-slate-200'}`} />}
              </div>
            ))}
          </div>
        </div>

        <div className="p-5">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Titre</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:border-blue-500 outline-none"
                  placeholder="Ex: Objectif Juin 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(typeConfig).map(([type, config]) => {
                    const Icon = config.icon;
                    return (
                      <button
                        key={type}
                        onClick={() => setFormData({ ...formData, type })}
                        className={`p-3 rounded-lg border-2 text-center transition-all ${formData.type === type ? `${config.bgColor} border-current` : 'border-slate-200'}`}
                      >
                        <Icon className={`h-5 w-5 mx-auto mb-1 ${formData.type === type ? config.textColor : 'text-slate-400'}`} />
                        <p className={`text-xs ${formData.type === type ? 'font-semibold' : 'text-slate-500'}`}>{config.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Date début</label>
                  <input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Date fin</label>
                  <input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                <textarea rows="2" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg resize-none" placeholder="Description..." />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Montant cible ({currentConfig.unit})</label>
                <input type="number" value={formData.target_amount} onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Bonus (%) (optionnel)</label>
                <input type="number" value={formData.bonus_percent} onChange={(e) => setFormData({ ...formData, bonus_percent: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="10" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Titre</span><span className="font-semibold">{formData.title}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Type</span><span className="font-semibold">{currentConfig.title}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Période</span><span className="font-semibold">{new Date(formData.start_date).toLocaleDateString('fr-FR')} → {new Date(formData.end_date).toLocaleDateString('fr-FR')}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Cible</span><span className="font-semibold text-emerald-600">{parseFloat(formData.target_amount || 0).toLocaleString('fr-FR')} {currentConfig.unit}</span></div>
              {formData.bonus_percent && <div className="flex justify-between"><span className="text-slate-500">Bonus</span><span className="font-semibold">{formData.bonus_percent}%</span></div>}
            </div>
          )}

          <div className="flex gap-3 pt-5 mt-4 border-t border-slate-100">
            {step > 1 && <button onClick={handlePrevious} className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 font-semibold">Précédent</button>}
            {step < 3 ? (
              <button onClick={handleNext} className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold">Suivant</button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-semibold disabled:opacity-50">
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : 'Créer'}
              </button>
            )}
            <button onClick={onClose} className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 font-semibold">Annuler</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dropdown Select Component pour les objectifs
const ObjectiveSelect = ({ objectives, selectedId, onSelect, loading }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedObjective = objectives.find(obj => obj.id === selectedId);

  return (
    <div className="relative w-full md:w-96" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
      >
        <div className="flex items-center gap-3 truncate">
          {selectedObjective ? (
            <>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${typeConfig[selectedObjective.type]?.bgColor || 'bg-slate-100'}`}>
                {(() => {
                  const Icon = typeConfig[selectedObjective.type]?.icon || Target;
                  return <Icon className={`h-5 w-5 ${typeConfig[selectedObjective.type]?.textColor || 'text-slate-600'}`} />;
                })()}
              </div>
              <div className="truncate text-left">
                <p className="text-base font-bold text-slate-800 truncate">{selectedObjective.title}</p>
                <p className="text-xs text-slate-500">{typeConfig[selectedObjective.type]?.title || selectedObjective.type}</p>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Target className="h-5 w-5 text-slate-400" />
              <span className="text-slate-600">Sélectionner un objectif</span>
            </div>
          )}
        </div>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 z-20 max-h-[400px] overflow-y-auto">
          <div className="p-2">
            <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              Mes objectifs
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-slate-300 border-t-blue-500" />
              </div>
            ) : objectives.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                Aucun objectif disponible
              </div>
            ) : (
              objectives.map((objective) => {
                const progress = objective.target_amount > 0 
                  ? Math.round((objective.current_amount / objective.target_amount) * 100) 
                  : 0;
                const config = typeConfig[objective.type] || typeConfig.revenue;
                const isSelected = selectedId === objective.id;
                
                return (
                  <button
                    key={objective.id}
                    onClick={() => {
                      onSelect(objective);
                      setIsOpen(false);
                    }}
                    className={`w-full rounded-xl p-3 text-left transition-all mb-1 ${
                      isSelected 
                        ? 'bg-blue-50 border border-blue-200' 
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${config.bgColor}`}>
                          <config.icon className={`h-4 w-4 ${config.textColor}`} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{objective.title}</p>
                          <p className="text-xs text-slate-500">{config.title}</p>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3 text-xs mb-2">
                      <div>
                        <p className="text-slate-400">Cible</p>
                        <p className="font-semibold text-slate-700">{formatValue(objective.type, objective.target_amount)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Progression</p>
                        <p className={`font-semibold ${progress >= 100 ? 'text-emerald-600' : 'text-slate-700'}`}>{progress}%</p>
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div 
                        className={`h-full rounded-full bg-gradient-to-r ${config.color}`} 
                        style={{ width: `${Math.min(progress, 100)}%` }} 
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Composant pour les KPI Cards - isolé et indépendant
const KPICards = ({ objective, loading }) => {
  if (!objective && !loading) return null;
  
  const progress = objective?.target_amount > 0 
    ? Math.round((objective.current_amount / objective.target_amount) * 100) 
    : 0;
    
  const config = typeConfig[objective?.type || 'revenue'];
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Progression</p>
            {loading ? (
              <div className="h-8 w-16 bg-slate-200 rounded animate-pulse mt-1"></div>
            ) : (
              <p className="text-2xl font-bold text-slate-800">{progress}%</p>
            )}
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
            <TrendingUpIcon className="h-5 w-5 text-blue-600" />
          </div>
        </div>
        {!loading && (
          <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.min(progress, 100)}%` }} />
          </div>
        )}
      </div>
      
      <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Statut</p>
            {loading ? (
              <div className="h-8 w-24 bg-slate-200 rounded animate-pulse mt-1"></div>
            ) : (
              <span className={`text-sm px-3 py-1 rounded-full ${getStatusBadge(objective?.status).className}`}>
                {getStatusBadge(objective?.status).label}
              </span>
            )}
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
            <Trophy className="h-5 w-5 text-amber-600" />
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Cible</p>
            {loading ? (
              <div className="h-8 w-32 bg-slate-200 rounded animate-pulse mt-1"></div>
            ) : (
              <p className="text-2xl font-bold text-slate-800">{formatValue(objective?.type, objective?.target_amount)}</p>
            )}
          </div>
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${config?.bgColor || 'bg-slate-100'}`}>
            {config?.icon && <config.icon className={`h-5 w-5 ${config?.textColor || 'text-slate-600'}`} />}
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase">Réalisé</p>
            {loading ? (
              <div className="h-8 w-32 bg-slate-200 rounded animate-pulse mt-1"></div>
            ) : (
              <p className="text-2xl font-bold text-emerald-600">{formatValue(objective?.type, objective?.current_amount)}</p>
            )}
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10">
            <Target className="h-5 w-5 text-purple-600" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant pour le graphique d'évolution - isolé
const EvolutionChart = ({ data, type, loading, dateRange, chartType, onChartTypeChange }) => {
  const config = typeConfig[type || 'revenue'];
  
  const renderChart = () => {
    if (loading) {
      return (
        <div className="h-80 flex flex-col items-center justify-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500 border-t-transparent"></div>
          <p className="text-slate-400 text-sm">Chargement des données...</p>
        </div>
      );
    }
    
    if (!data || data.length === 0) {
      return (
        <div className="h-80 flex flex-col items-center justify-center gap-3">
          <Activity className="h-12 w-12 text-slate-300" />
          <p className="text-slate-400 text-sm">Aucune donnée disponible pour le graphique</p>
          <p className="text-xs text-slate-400">Sélectionnez un objectif pour voir l'évolution</p>
        </div>
      );
    }

    const commonProps = { 
      data: data, 
      margin: { top: 20, right: 30, left: 10, bottom: 10 } 
    };
    
    if (chartType === 'bar') {
      return (
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis 
            dataKey="period" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748B' }}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#64748B' }}
          />
          <Tooltip content={<CustomTooltip unit={config?.unit} />} />
          <Legend 
            verticalAlign="top" 
            height={36}
            iconType="circle"
            formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
          />
          <Bar 
            dataKey="realized" 
            name="Réalisé" 
            fill={config?.realizedColor || "#2563EB"} 
            radius={[6, 6, 0, 0]} 
            barSize={40}
          />
          <Bar 
            dataKey="target" 
            name="Objectif" 
            fill={config?.targetColor || "#3B82F6"} 
            radius={[6, 6, 0, 0]} 
            barSize={40}
          />
        </BarChart>
      );
    }
    
    return (
      <LineChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis 
          dataKey="period" 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: '#64748B' }}
        />
        <YAxis 
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: '#64748B' }}
        />
        <Tooltip content={<CustomTooltip unit={config?.unit} />} />
        <Legend 
          verticalAlign="top" 
          height={36}
          iconType="circle"
          formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
        />
        <Line 
          type="monotone" 
          dataKey="realized" 
          name="Réalisé" 
          stroke={config?.realizedColor || "#2563EB"} 
          strokeWidth={3} 
          dot={{ r: 5, fill: config?.realizedColor || "#2563EB", strokeWidth: 2 }}
          activeDot={{ r: 7 }}
        />
        <Line 
          type="monotone" 
          dataKey="target" 
          name="Objectif" 
          stroke={config?.targetColor || "#3B82F6"} 
          strokeWidth={3} 
          strokeDasharray="6 4"
          dot={{ r: 4, fill: config?.targetColor || "#3B82F6" }}
        />
      </LineChart>
    );
  };

  return (
    <Card className="border-none shadow-lg rounded-2xl overflow-hidden mb-8">
      <div className="p-5 border-b border-slate-100 bg-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Évolution des objectifs</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Suivi de la progression dans le temps - {dateRange?.label || ''}
            </p>
          </div>
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            <button 
              onClick={() => onChartTypeChange('bar')} 
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${chartType === 'bar' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Barres
            </button>
            <button 
              onClick={() => onChartTypeChange('line')} 
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${chartType === 'line' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
            >
              <LineChartIcon className="h-3.5 w-3.5" />
              Lignes
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-5">
        <ResponsiveContainer width="100%" height={350}>
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

// Composant pour le détail de l'objectif
const ObjectiveDetail = ({ objective, loading }) => {
  if (!objective && !loading) return null;
  
  const config = typeConfig[objective?.type || 'revenue'];
  const progress = objective?.target_amount > 0 
    ? Math.round((objective.current_amount / objective.target_amount) * 100) 
    : 0;
    
  return (
    <Card className="border-none shadow-lg rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-slate-100">
        <h3 className="text-lg font-bold text-slate-800">Détail de l'objectif</h3>
        <p className="text-xs text-slate-500 mt-0.5">Performance détaillée</p>
      </div>
      <div className="p-5">
        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-slate-200 rounded animate-pulse"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-24 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-24 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-24 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-24 bg-slate-200 rounded animate-pulse"></div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-2">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${config?.color} shadow-md`}>
                  {config?.icon && <config.icon className="h-6 w-6 text-white" />}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-800">{objective?.title}</h4>
                  <p className="text-xs text-slate-500">{config?.title}</p>
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-2">{objective?.description || 'Aucune description disponible'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400">Cible</p>
                <p className="text-lg font-bold text-slate-800">{formatValue(objective?.type, objective?.target_amount)}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400">Réalisé</p>
                <p className="text-lg font-bold text-emerald-600">{formatValue(objective?.type, objective?.current_amount)}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400">Progression</p>
                <p className="text-lg font-bold text-slate-800">{progress}%</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400">Restant</p>
                <p className="text-lg font-bold text-amber-600">{formatValue(objective?.type, Math.max((objective?.target_amount || 0) - (objective?.current_amount || 0), 0))}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">Période</span>
                <span className="font-medium">
                  {objective?.start_date ? new Date(objective.start_date).toLocaleDateString('fr-FR') : '-'} → 
                  {objective?.end_date ? new Date(objective.end_date).toLocaleDateString('fr-FR') : '-'}
                </span>
              </div>
              {objective?.bonus_percent && (
                <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                  <span className="text-slate-500">Bonus</span>
                  <span className="font-medium text-amber-600">{objective.bonus_percent}% si objectif atteint</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Card>
  );
};

// Composant pour les top contributeurs - isolé
const TopContributors = ({ contributors, dateRange, loading }) => {
  return (
    <Card className="border-none shadow-lg rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Top leads contributeurs</h3>
            <p className="text-xs text-slate-500 mt-0.5">Meilleures performances (CA) - {dateRange?.label || ''}</p>
          </div>
          <Trophy className="h-5 w-5 text-amber-500" />
        </div>
      </div>
      <div className="p-5">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-200 rounded-full animate-pulse"></div>
                  <div className="h-10 w-32 bg-slate-200 rounded animate-pulse"></div>
                </div>
                <div className="h-6 w-24 bg-slate-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        ) : !contributors || contributors.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">Aucun contributeur trouvé</p>
            <p className="text-xs text-slate-400">Aucun lead converti sur cette période</p>
          </div>
        ) : (
          <div className="space-y-4">
            {contributors.slice(0, 5).map((contributor, index) => (
              <div key={contributor.id || index} className="flex items-center justify-between group hover:bg-slate-50 p-2 rounded-lg transition-all">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-amber-100 text-amber-700' : 
                    index === 1 ? 'bg-slate-100 text-slate-600' : 
                    index === 2 ? 'bg-orange-100 text-orange-700' : 
                    'bg-slate-50 text-slate-400'
                  }`}>
                    {index === 0 ? <Trophy className="h-4 w-4" /> : index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{contributor.name}</p>
                    {contributor.converted_at && (
                      <p className="text-xs text-slate-400">Converti le {new Date(contributor.converted_at).toLocaleDateString('fr-FR')}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-emerald-600">{formatValue('revenue', contributor.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100">
          <button className="flex-1 text-center text-xs font-medium text-blue-600 bg-blue-50 py-2.5 rounded-xl hover:bg-blue-100 transition-colors">
            Voir tous les objectifs
          </button>
          <button className="flex-1 text-center text-xs font-medium text-blue-600 bg-blue-50 py-2.5 rounded-xl hover:bg-blue-100 transition-colors">
            Voir tous les leads
          </button>
        </div>
      </div>
    </Card>
  );
};

// Composant Principal
export default function Objectives() {
  const [activeObjective, setActiveObjective] = useState(null);
  const [activeObjectiveDetails, setActiveObjectiveDetails] = useState(null);
  const [evolutionData, setEvolutionData] = useState([]);
  const [topContributors, setTopContributors] = useState([]);
  const [objectivesList, setObjectivesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingObjectiveData, setLoadingObjectiveData] = useState(false);
  const [loadingObjectivesList, setLoadingObjectivesList] = useState(false);
  const [dateFilter, setDateFilter] = useState("month");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [chartType, setChartType] = useState("bar");
  const [showModal, setShowModal] = useState(false);
  const [currentDateRange, setCurrentDateRange] = useState({ start_date: '', end_date: '', label: '' });

  // Calculer la plage de dates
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
      label = `Semaine du ${firstDay.getDate()} ${firstDay.toLocaleString('fr-FR', { month: 'short' })}`;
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

  // Mettre à jour la plage de dates
  useEffect(() => {
    setCurrentDateRange(getDateRange());
  }, [dateFilter, getDateRange]);

  // Charger la liste des objectifs (une seule fois)
  const loadObjectivesList = useCallback(async () => {
    setLoadingObjectivesList(true);
    try {
      const response = await getObjectives({ per_page: 100 });
      const list = response.data.data.data || [];
      setObjectivesList(list);
      
      // Sélectionner le premier objectif si aucun n'est sélectionné
      if (list.length > 0 && !activeObjective) {
        setActiveObjective(list[0]);
      }
    } catch (err) {
      console.error('Erreur chargement objectifs:', err);
    } finally {
      setLoadingObjectivesList(false);
    }
  }, [activeObjective]);

  // Charger toutes les données de l'objectif actif (isolé)
  const loadActiveObjectiveData = useCallback(async () => {
    if (!activeObjective?.id) return;
    
    setLoadingObjectiveData(true);
    try {
      const params = {
        objective_id: activeObjective.id,
        start_date: currentDateRange.start_date,
        end_date: currentDateRange.end_date
      };
      
      console.log(`📊 Chargement des données pour l'objectif: ${activeObjective.title} (ID: ${activeObjective.id})`, params);
      
      // Récupérer les détails de l'objectif
      const detailResponse = await getObjectiveDetails(activeObjective.id);
      setActiveObjectiveDetails(detailResponse.data.data);
      
      // Récupérer les données d'évolution
      const evolutionResponse = await getObjectiveEvolution(params);
      let evolution = evolutionResponse.data.data || [];
      const formattedEvolution = evolution.map(item => ({
        period: item.period,
        target: item.target,
        realized: item.realized,
        progress: item.progress
      }));
      setEvolutionData(formattedEvolution);
      
      // Récupérer les statistiques (contient top_contributors pour cet objectif)
      const statsResponse = await getObjectiveStats(params);
      const stats = statsResponse.data.data;
      setTopContributors(stats?.top_contributors || []);
      
      console.log(`✅ Données chargées pour: ${activeObjective.title}`, {
        evolution: formattedEvolution.length,
        contributors: stats?.top_contributors?.length || 0
      });
      
    } catch (err) {
      console.error(`❌ Erreur de chargement pour l'objectif ${activeObjective?.title}:`, err);
    } finally {
      setLoadingObjectiveData(false);
    }
  }, [activeObjective, currentDateRange]);

  // Rafraîchir l'objectif actif uniquement (pas tous les objectifs)
  const refreshActiveObjective = useCallback(async () => {
    if (!activeObjective?.id) return;
    
    try {
      // Rafraîchir l'objectif via API
      await refreshSingleObjective(activeObjective.id);
      // Recharger les données
      await loadActiveObjectiveData();
      // Mettre à jour l'objectif dans la liste
      const updatedObjective = objectivesList.find(o => o.id === activeObjective.id);
      if (updatedObjective) {
        setActiveObjective(updatedObjective);
      }
    } catch (err) {
      console.error('Erreur lors du rafraîchissement:', err);
    }
  }, [activeObjective, objectivesList, loadActiveObjectiveData]);

  // Écouter les événements de mise à jour des leads (uniquement pour l'objectif actif)
  useEffect(() => {
    const handleLeadUpdateForActiveObjective = (event) => {
      // Vérifier si le lead appartient à l'objectif actif
      const { leadId, objectiveId } = event.detail || {};
      
      // Si l'événement concerne l'objectif actif ou s'il n'y a pas d'ID spécifié
      if (!objectiveId || objectiveId === activeObjective?.id) {
        console.log(`🔄 Lead mis à jour, rafraîchissement de l'objectif actif: ${activeObjective?.title}`);
        refreshActiveObjective();
      }
    };
    
    window.addEventListener('leadUpdated', handleLeadUpdateForActiveObjective);
    window.addEventListener('leadConverted', handleLeadUpdateForActiveObjective);
    window.addEventListener('objectiveUpdated', handleLeadUpdateForActiveObjective);
    
    return () => {
      window.removeEventListener('leadUpdated', handleLeadUpdateForActiveObjective);
      window.removeEventListener('leadConverted', handleLeadUpdateForActiveObjective);
      window.removeEventListener('objectiveUpdated', handleLeadUpdateForActiveObjective);
    };
  }, [activeObjective, refreshActiveObjective]);

  // Charger la liste au démarrage
  useEffect(() => {
    loadObjectivesList();
  }, [loadObjectivesList]);

  // Charger les données de l'objectif actif quand il change ou quand la période change
  useEffect(() => {
    if (activeObjective && currentDateRange.start_date && currentDateRange.end_date) {
      loadActiveObjectiveData();
    }
  }, [activeObjective, currentDateRange, loadActiveObjectiveData]);

  const handleObjectiveSelect = (objective) => {
    setActiveObjective(objective);
    // Les données seront chargées automatiquement via l'effet ci-dessus
  };

  const handleRefresh = () => {
    refreshActiveObjective();
    loadObjectivesList();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto max-w-7xl p-6">
        
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Objectifs commerciaux</h1>
            <p className="text-sm text-slate-500 mt-1">Suivi de vos objectifs et performances</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleRefresh} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:shadow-md transition-all">
              <RefreshCw className="h-4 w-4 text-slate-400" />
              Actualiser
            </button>
            <div className="relative">
              <button onClick={() => setShowDatePicker(!showDatePicker)} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                <span>{currentDateRange.label}</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>
              {showDatePicker && (
                <div className="absolute top-full right-0 mt-2 bg-white rounded-xl shadow-xl border p-2 z-20 min-w-[160px]">
                  {['week', 'month', 'year'].map((filter) => (
                    <button key={filter} onClick={() => { setDateFilter(filter); setShowDatePicker(false); }} className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-slate-50">
                      {filter === 'week' ? 'Cette semaine' : filter === 'month' ? 'Ce mois' : 'Cette année'}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-all">
              <PlusCircle className="h-4 w-4" />
              Nouvel objectif
            </button>
          </div>
        </div>

        {/* Sélecteur d'objectif */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Objectif sélectionné</h2>
            <p className="text-sm text-slate-500">Choisissez un objectif pour voir les détails et l'évolution</p>
          </div>
          <ObjectiveSelect
            objectives={objectivesList}
            selectedId={activeObjective?.id}
            onSelect={handleObjectiveSelect}
            loading={loadingObjectivesList}
          />
        </div>

        {/* KPI Cards - uniquement pour l'objectif actif */}
        <KPICards 
          objective={activeObjectiveDetails || activeObjective} 
          loading={loadingObjectiveData} 
        />

        {/* Graphique d'évolution - uniquement pour l'objectif actif */}
        <EvolutionChart 
          data={evolutionData}
          type={activeObjective?.type}
          loading={loadingObjectiveData}
          dateRange={currentDateRange}
          chartType={chartType}
          onChartTypeChange={setChartType}
        />

        {/* Détail et Top contributeurs */}
        <div className="grid gap-6 lg:grid-cols-2">
          <ObjectiveDetail 
            objective={activeObjectiveDetails || activeObjective} 
            loading={loadingObjectiveData} 
          />
          <TopContributors 
            contributors={topContributors}
            dateRange={currentDateRange}
            loading={loadingObjectiveData}
          />
        </div>
      </div>

      <CreateObjectiveModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => { 
          loadObjectivesList(); 
          if (activeObjective) {
            refreshActiveObjective();
          }
        }}
      />

      <style>{`
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}