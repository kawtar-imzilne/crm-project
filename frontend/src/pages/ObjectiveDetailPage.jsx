import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSettings } from "../context/SettingsContext";
import {
  ArrowLeft,
  RefreshCw,
  Edit2,
  Trash2,
  Download,
  Share2,
  MoreHorizontal,
  Clock,
  Target,
  CheckCircle2,
  AlertTriangle,
  Users,
  Trophy,
  Phone,
  Calendar,
  User,
  Eye,
  X,
  PhoneCall,
  MapPin,
  Briefcase,
  TrendingUp,
  FileText
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import {
  getObjectiveDetails,
  getObjectiveEvolution,
  getObjectiveStats,
  getObjectiveData,
  getObjectiveContributions,
  refreshSingleObjective,
  deleteObjective
} from '../services/objectiveService';
import {
  OBJECTIVE_TYPES,
  calculateProgress,
  getObjectiveStatus,
  formatObjectiveValue,
} from '../constants/objectiveConfig';
import useObjectiveTypes from '../hooks/useObjectiveTypes';
import ObjectiveStatusBadge from '../components/Objectives/ObjectiveStatusBadge';

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card-dark rounded-xl shadow-2xl p-4 min-w-[260px] border border-white/20">
        <p className="text-sm font-bold text-gray-800 mb-3 pb-2 border-b border-gray-100">
          {label}
        </p>
        <div className="space-y-2">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: entry.color }} 
                />
                <span className="text-sm text-gray-600">{entry.name}</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">
                  {typeof entry.value === 'number' ? Number(entry.value).toLocaleString() : entry.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function ObjectiveDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, formatDate: fd } = useSettings();

  const [objective, setObjective] = useState(null);
  const [evolutionData, setEvolutionData] = useState([]);
  const [hasLinkedLeads, setHasLinkedLeads] = useState(true);
  const [topContributors, setTopContributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('line');
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showDataModal, setShowDataModal] = useState(false);
  const [associatedData, setAssociatedData] = useState([]);
  const [associatedDataLoading, setAssociatedDataLoading] = useState(false);
  const [associatedDataCount, setAssociatedDataCount] = useState(0);
  const [contributions, setContributions] = useState([]);
  const [contributionsLoading, setContributionsLoading] = useState(false);

  const { types: objectiveTypes } = useObjectiveTypes();

  const typeConfig = objective ? (objectiveTypes[objective.type] || OBJECTIVE_TYPES[objective.type]) : null;
  const progress = objective ? calculateProgress(objective.current_amount, objective.target_amount) : 0;
  const status = objective ? getObjectiveStatus(objective) : null;

  const loadObjectiveData = useCallback(async () => {
    setLoading(true);
    try {
      const detailRes = await getObjectiveDetails(id);
      const obj = detailRes.data.data;
      setObjective(obj);

      const evolutionRes = await getObjectiveEvolution({
        objective_id: id,
        start_date: obj.start_date,
        end_date: obj.end_date,
        granularity: 'week',
      });
      const evoData = evolutionRes.data.data;
      const evoList = Array.isArray(evoData) ? evoData : (evoData?.evolution || []);
      const linked = Array.isArray(evoData) ? true : (evoData?.has_linked_leads ?? true);
      setHasLinkedLeads(linked);
      setEvolutionData(evoList.map(item => ({
        period: item.period,
        target: item.target,
        realized: item.realized
      })));

      const statsRes = await getObjectiveStats({ objective_id: id });
      setTopContributors(statsRes.data.data?.top_clients || []);

      if (obj.mode === 'team') {
        setContributionsLoading(true);
        try {
          const contribRes = await getObjectiveContributions(id);
          setContributions(contribRes.data.data?.contributions || []);
        } catch (e) {
          console.error('Erreur chargement contributions:', e);
        } finally {
          setContributionsLoading(false);
        }
      }
    } catch (err) {
      console.error('Erreur chargement objectif:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadObjectiveData();
  }, [loadObjectiveData]);

  const handleRefresh = async () => {
    try {
      await refreshSingleObjective(id);
      await loadObjectiveData();
    } catch (err) {
      console.error('Erreur rafraîchissement:', err);
    }
  };

  const handleEdit = () => {
    // À implémenter - ouvrir modal d'édition
    console.log('Edit objective:', objective);
  };

  const handleDelete = async () => {
    if (window.confirm(t('objectives.confirm_delete_msg'))) {
      try {
        await deleteObjective(id);
        navigate('/objectives');
      } catch (err) {
        console.error('Erreur suppression:', err);
      }
    }
  };

  const handleShowData = async () => {
    setShowDataModal(true);
    setAssociatedDataLoading(true);
    try {
      const res = await getObjectiveData(id);
      const data = res.data.data;
      setAssociatedData(data.records || []);
      setAssociatedDataCount(data.count || 0);
    } catch (err) {
      console.error('Erreur chargement données associées:', err);
      setAssociatedData([]);
    } finally {
      setAssociatedDataLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-16 bg-gray-200 rounded-lg w-1/4"></div>
            <div className="h-16 bg-gray-200 rounded-2xl mb-8"></div>
            <div className="h-80 bg-gray-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!objective) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <button
            onClick={() => navigate('/objectives')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors mb-8"
          >
            <ArrowLeft className="h-5 w-5" />
            {t('common.back')}
          </button>
          <div className="text-center">
            <p className="text-gray-500 text-lg">{t('objectives.no_objectives')}</p>
          </div>
        </div>
      </div>
    );
  }

  const remaining = objective ? Math.max(objective.target_amount - objective.current_amount, 0) : 0;
  const unitLabel = typeConfig?.unit || '';
  const typeLabels = {
    calls: 'Voir les appels',
    meetings: 'Voir les rendez-vous',
    leads: 'Voir les leads',
    revenue: 'Voir les revenus',
  };
  const dataTypeLabel = typeLabels[objective?.type] || 'Voir les données';
  const endDateFormatted = objective
    ? new Date(objective.end_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';
  const startDateFormatted = objective
    ? new Date(objective.start_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Décoration arrière-plan */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-emerald-200/30 to-teal-200/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-8">
        {/* Header avec navigation */}
        <div className="mb-8 flex items-center justify-between animate-slideUp">
          <button
            onClick={() => navigate('/objectives')}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-white/50 rounded-lg transition-all duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
            {t('common.back')}
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleShowData}
              className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-sm font-semibold text-emerald-600 hover:shadow-xl transition-all"
            >
              <Eye className="h-4 w-4" />
              {dataTypeLabel}
            </button>
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-sm font-semibold text-gray-700 hover:shadow-xl transition-all"
            >
              <RefreshCw className="h-4 w-4" />
              {t('common.refresh')}
            </button>
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-sm font-semibold text-blue-600 hover:shadow-xl transition-all"
            >
              <Edit2 className="h-4 w-4" />
              {t('common.edit')}
            </button>
            <div className="relative">
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-sm font-semibold text-gray-700 hover:shadow-xl transition-all"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {showMoreMenu && (
                <div className="absolute top-full right-0 mt-2 glass-card rounded-xl shadow-2xl z-20 border border-white/20">
                  <button className="w-full text-left px-4 py-2.5 hover:bg-white/50 text-gray-700 text-sm font-medium transition-all">
                    <Download className="h-4 w-4 inline mr-2" />
                    {t('common.export')}
                  </button>
                  <button className="w-full text-left px-4 py-2.5 hover:bg-white/50 text-gray-700 text-sm font-medium transition-all">
                    <Share2 className="h-4 w-4 inline mr-2" />
                    {t('common.share')}
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-red-600 text-sm font-medium transition-all border-t border-white/10"
                  >
                    <Trash2 className="h-4 w-4 inline mr-2" />
                    {t('common.delete')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="mb-8 glass-card rounded-2xl p-8 overflow-hidden animate-slideUp relative">
          <div className="absolute -top-20 -right-20 w-40 h-40 opacity-20 rounded-full" style={{ backgroundColor: typeConfig?.color }}></div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div 
                className="h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg"
                style={{ backgroundColor: typeConfig?.bgColor }}
              >
                {typeConfig?.icon && <typeConfig.icon className="h-8 w-8" style={{ color: typeConfig?.textColor }} />}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900">{objective.title}</h1>
                <p className="text-gray-500 mt-1">{objective.description}</p>
              </div>
              <ObjectiveStatusBadge status={status} />
            </div>

            <div className="mt-6 flex flex-wrap gap-6 items-start">
              <div>
                <p className="text-sm text-gray-500 mb-1">{t('objectives.end_date')}</p>
                <p className="text-sm font-semibold text-gray-900">
                  {fd(objective.start_date)} → {fd(objective.end_date)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">{t('common.type')}</p>
                <div 
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold"
                  style={{ 
                    backgroundColor: typeConfig?.bgColor,
                    color: typeConfig?.textColor 
                  }}
                >
                  {typeConfig?.title}
                </div>
              </div>
              {objective.bonus_percent && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">{t('objectives.bonus')}</p>
                  <p className="text-sm font-semibold text-orange-600">{objective.bonus_percent}%</p>
                </div>
              )}
              {objective.users?.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Membres assignés</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {objective.users.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium"
                      >
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[9px] font-bold">
                          {(u.name || u.email || "U").charAt(0).toUpperCase()}
                        </div>
                        {u.name || u.email}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progression globale — KPI principal */}
        <div className="mb-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-slideUp">
          <div className="flex flex-col lg:flex-row items-stretch">

            {/* Gauche — Progress Ring */}
            <div className="flex items-center justify-center px-8 py-8 lg:py-0 lg:px-10 bg-gradient-to-br from-slate-50 to-white lg:border-r border-slate-100">
              <div className="relative w-36 h-36 flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                  <circle
                    cx="60" cy="60" r="50" fill="none"
                    stroke={typeConfig?.realizedColor || '#3B82F6'}
                    strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 50}
                    strokeDashoffset={2 * Math.PI * 50 * (1 - Math.min(progress / 100, 1))}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-slate-900">{progress}%</span>
                  <span className="text-[10px] font-medium text-slate-400 mt-0.5">réalisé</span>
                </div>
              </div>
            </div>

            {/* Centre — Valeur principale */}
            <div className="flex flex-col items-center justify-center px-8 py-8 lg:py-0 lg:px-10 lg:border-r border-slate-100">
              <div className="text-center">
                <div className="flex items-baseline gap-1.5 justify-center">
                  <span className="text-4xl font-extrabold text-slate-900">{objective?.current_amount ?? 0}</span>
                  <span className="text-xl font-semibold text-slate-300">/</span>
                  <span className="text-4xl font-extrabold text-slate-900">{objective?.target_amount ?? 0}</span>
                </div>
                <p className="text-sm font-medium text-slate-500 mt-1">
                  {unitLabel ? `${unitLabel.toLowerCase()} réalisés` : 'réalisés'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Objectif mensuel</p>
              </div>
            </div>

            {/* Droite — Statistiques */}
            <div className="flex flex-col justify-center gap-4 px-8 py-7 lg:py-0 lg:px-10 lg:border-r border-slate-100">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50">
                  <Target className="h-4 w-4 text-orange-500" />
                </span>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Objectif</p>
                  <p className="text-sm font-bold text-slate-800">{objective?.target_amount ?? 0} {unitLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                </span>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Réalisé</p>
                  <p className="text-sm font-bold text-slate-800">{objective?.current_amount ?? 0} {unitLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50">
                  <AlertTriangle className="h-4 w-4 text-violet-500" />
                </span>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Reste à faire</p>
                  <p className="text-sm font-bold text-slate-800">{remaining} {unitLabel}</p>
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
                <p className="text-sm font-semibold text-slate-800 truncate">{objective?.title}</p>
                {objective?.description && (
                  <p className="text-xs text-slate-400 truncate mt-0.5">{objective.description}</p>
                )}
                <p className="text-[11px] text-slate-400 mt-1">
                  {startDateFormatted} → {endDateFormatted}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* ===== Individual mode: Responsable de l'objectif ===== */}
        {objective.mode === 'individual' && objective.users?.length > 0 && (
          <div className="mb-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-slideUp">
            <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-blue-50/50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600" />
                    Responsable de l'objectif
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Membre assigné à cet objectif
                  </p>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="flex items-center gap-6 p-6 rounded-2xl bg-gradient-to-r from-blue-50/50 to-white border border-blue-100">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-lg shadow-blue-500/25">
                  {(objective.users[0].name || "U").charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-lg font-bold text-gray-900">{objective.users[0].name}</p>
                  <p className="text-sm text-gray-500">{objective.users[0].email}</p>
                </div>
                <div className="flex items-center gap-6 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-xs text-gray-500 mb-0.5">Réalisé</p>
                    <p className="font-bold text-slate-800 text-lg">{objective.current_amount?.toLocaleString('fr-FR') || 0}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 mb-0.5">Objectif</p>
                    <p className="font-semibold text-slate-600">{objective.target_amount?.toLocaleString('fr-FR') || 0}</p>
                  </div>
                  <div className="w-32">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-500">Progression</span>
                      <span className={`text-xs font-bold ${
                        progress >= 80 ? 'text-emerald-600' :
                        progress >= 50 ? 'text-amber-600' :
                        'text-red-500'
                      }`}>
                        {progress}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          progress >= 80 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' :
                          progress >= 50 ? 'bg-gradient-to-r from-amber-400 to-amber-500' :
                          'bg-gradient-to-r from-red-400 to-red-500'
                        }`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== Team mode: Membres de l'équipe ===== */}
        {objective.mode === 'team' && objective.users?.length > 0 && (
          <div className="mb-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-slideUp">
            <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-purple-50/50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Users className="h-5 w-5 text-purple-600" />
                    Membres de l'équipe
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Membres affectés à cet objectif
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold border border-purple-200">
                  <Users className="h-3.5 w-3.5" />
                  {objective.users.length} membre{objective.users.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <div className="p-8">
              <div className="flex flex-wrap gap-4">
                {objective.users.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-slate-50/50 to-white border border-slate-100 hover:shadow-md transition-all">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {(u.name || u.email || "U").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{u.name}</p>
                      <p className="text-xs text-gray-500 truncate">{u.email}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-gray-400 text-center">
                {objective.users.length} membre{objective.users.length > 1 ? 's' : ''} affecté{objective.users.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
        )}

        {/* ===== Team mode: Top contributeurs ===== */}
        {objective.mode === 'team' && (
          <div className="mb-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-slideUp">
            <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-amber-50/50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-600" />
                    Top contributeurs
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Meilleurs performers · {objective?.type === 'calls' ? 'Appels' : objective?.type === 'meetings' ? 'Rendez-vous' : objective?.type === 'leads' ? 'Leads convertis' : objective?.type === 'revenue' ? 'Revenus' : 'Activités'}
                  </p>
                </div>
              </div>
            </div>
            <div className="p-8">
              {contributions.length > 0 ? (
                <div className="space-y-3">
                  {contributions.slice(0, 3).map((member, idx) => {
                    const medals = [
                      { emoji: '🥇', label: '1er' },
                      { emoji: '🥈', label: '2ème' },
                      { emoji: '🥉', label: '3ème' },
                    ];
                    const medal = medals[idx];

                    return (
                      <div key={member.user_id} className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-slate-50/50 to-white border border-slate-100 hover:shadow-md transition-all">
                        <div className="flex items-center gap-4">
                          <span className="text-2xl">{medal.emoji}</span>
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {(member.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{member.name}</p>
                            <p className="text-sm text-gray-500">{member.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-800 text-lg">{member.current_amount.toLocaleString('fr-FR')}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {objective?.type === 'calls' ? 'appels' : objective?.type === 'meetings' ? 'rdv' : objective?.type === 'leads' ? 'leads' : objective?.type === 'revenue' ? 'MAD' : 'actions'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  {objective.users.map((u) => (
                    <div key={u.id} className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-slate-50/50 to-white border border-slate-100">
                      <div className="flex items-center gap-4">
                        <span className="text-2xl opacity-30">—</span>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {(u.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{u.name}</p>
                          <p className="text-sm text-gray-500">{u.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-400 text-lg">0</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {objective?.type === 'calls' ? 'appels' : objective?.type === 'meetings' ? 'rdv' : objective?.type === 'leads' ? 'leads' : objective?.type === 'revenue' ? 'MAD' : 'actions'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Associated Data Modal */}
      {showDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowDataModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-[95vw] max-w-5xl max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: typeConfig?.bgColor }}>
                  {typeConfig?.icon && <typeConfig.icon className="h-5 w-5" style={{ color: typeConfig?.textColor }} />}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{dataTypeLabel}</h3>
                  <p className="text-xs text-slate-500">
                    {objective?.title} · {associatedDataCount} résultat{associatedDataCount !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDataModal(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {associatedDataLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-10 h-10 border-3 border-slate-200 rounded-full mb-4">
                    <div className="w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin" />
                  </div>
                  <p className="text-sm text-slate-500">Chargement des données...</p>
                </div>
              ) : associatedData.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                    <FileText className="h-8 w-8 text-slate-400" />
                  </div>
                  <p className="text-slate-600 font-medium">Aucune donnée associée</p>
                  <p className="text-sm text-slate-400 mt-1">Aucun élément trouvé pour cette période</p>
                </div>
              ) : objective?.type === 'calls' || objective?.type === 'meetings' ? (
                /* Activities table */
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Lead / Client</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Commercial</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Durée</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {associatedData.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            {new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                            <br />
                            <span className="text-xs text-slate-400">
                              {new Date(item.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-slate-900">{item.lead_name}</p>
                            {item.client_name !== '—' && (
                              <p className="text-xs text-slate-500">{item.client_name}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">{item.commercial}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                              item.status === 'completed' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : item.status === 'pending' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                              : item.status === 'cancelled' ? 'bg-slate-100 text-slate-500 ring-1 ring-slate-200'
                              : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">
                            {item.duration != null ? `${item.duration} min` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : objective?.type === 'leads' || objective?.type === 'revenue' ? (
                /* Leads table */
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Lead / Client</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Commercial</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                        {objective?.type === 'revenue' && (
                          <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Valeur</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {associatedData.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            {new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-slate-900">{item.lead_name}</p>
                            {item.client_name !== '—' && (
                              <p className="text-xs text-slate-500">{item.client_name}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">{item.commercial}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                              converti
                            </span>
                          </td>
                          {objective?.type === 'revenue' && (
                            <td className="px-4 py-3 text-sm font-semibold text-emerald-600 text-right">
                              {item.value != null ? `${Number(item.value).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD` : '—'}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Lead / Client</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Commercial</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {associatedData.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 text-sm text-slate-900">
                            {new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-slate-900">{item.lead_name}</p>
                            {item.client_name !== '—' && (
                              <p className="text-xs text-slate-500">{item.client_name}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">{item.commercial}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                              item.status === 'converted' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Données basées sur la période du {startDateFormatted} au {endDateFormatted}
              </p>
              <button
                onClick={() => setShowDataModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
