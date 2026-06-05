import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  Edit2,
  Trash2,
  Download,
  Share2,
  MoreHorizontal,
  Clock,
  TrendingUp,
  Target,
  CheckCircle2,
  AlertTriangle,
  Users,
  Trophy,
  Award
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
  refreshSingleObjective,
  updateObjective,
  deleteObjective
} from '../services/objectiveService';
import {
  OBJECTIVE_TYPES,
  calculateProgress,
  getObjectiveStatus,
  formatObjectiveValue,
} from '../constants/objectiveConfig';
import ObjectiveStatusBadge from '../components/Objectives/ObjectiveStatusBadge';
import ObjectiveProgressBar from '../components/Objectives/ObjectiveProgressBar';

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
                {typeof entry.value === 'number' ? entry.value.toLocaleString('fr-FR') : entry.value}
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

  const [objective, setObjective] = useState(null);
  const [evolutionData, setEvolutionData] = useState([]);
  const [topContributors, setTopContributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('month');
  const [chartType, setChartType] = useState('line');
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const typeConfig = objective ? OBJECTIVE_TYPES[objective.type] : null;
  const progress = objective ? calculateProgress(objective.current_amount, objective.target_amount) : 0;
  const status = objective ? getObjectiveStatus(objective) : null;

  // Calculer les statistiques
  const getStats = useCallback(() => {
    if (!objective) return [];
    
    return [
      {
        label: 'Progression',
        value: progress + '%',
        icon: TrendingUp,
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
      },
      {
        label: 'Réalisé',
        value: formatObjectiveValue(objective.type, objective.current_amount),
        icon: CheckCircle2,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
      },
      {
        label: 'Objectif',
        value: formatObjectiveValue(objective.type, objective.target_amount),
        icon: Target,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
      },
      {
        label: 'Restant',
        value: formatObjectiveValue(objective.type, Math.max(objective.target_amount - objective.current_amount, 0)),
        icon: AlertTriangle,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
      },
    ];
  }, [objective, progress]);

  const loadObjectiveData = useCallback(async () => {
    setLoading(true);
    try {
      // Charger les détails
      const detailRes = await getObjectiveDetails(id);
      setObjective(detailRes.data.data);

      // Charger l'évolution
      const evolutionRes = await getObjectiveEvolution({
        objective_id: id,
      });
      setEvolutionData((evolutionRes.data.data || []).map(item => ({
        period: item.period,
        target: item.target,
        realized: item.realized
      })));

      // Charger les contributeurs
      const statsRes = await getObjectiveStats({ objective_id: id });
      setTopContributors(statsRes.data.data?.top_contributors || []);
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
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet objectif ?')) {
      try {
        await deleteObjective(id);
        navigate('/objectives');
      } catch (err) {
        console.error('Erreur suppression:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-16 bg-gray-200 rounded-lg w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
              ))}
            </div>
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
            Retour aux objectifs
          </button>
          <div className="text-center">
            <p className="text-gray-500 text-lg">Objectif non trouvé</p>
          </div>
        </div>
      </div>
    );
  }

  const stats = getStats();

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
            Retour
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-sm font-semibold text-gray-700 hover:shadow-xl transition-all"
            >
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-5 py-2.5 glass-card rounded-xl text-sm font-semibold text-blue-600 hover:shadow-xl transition-all"
            >
              <Edit2 className="h-4 w-4" />
              Modifier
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
                    Exporter
                  </button>
                  <button className="w-full text-left px-4 py-2.5 hover:bg-white/50 text-gray-700 text-sm font-medium transition-all">
                    <Share2 className="h-4 w-4 inline mr-2" />
                    Partager
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-red-600 text-sm font-medium transition-all border-t border-white/10"
                  >
                    <Trash2 className="h-4 w-4 inline mr-2" />
                    Supprimer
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
                <p className="text-sm text-gray-500 mb-1">Période</p>
                <p className="text-sm font-semibold text-gray-900">
                  {new Date(objective.start_date).toLocaleDateString('fr-FR')} → {new Date(objective.end_date).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Type</p>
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
                  <p className="text-sm text-gray-500 mb-1">Bonus</p>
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

        {/* KPI Cards */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slideUp">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="glass-card rounded-2xl p-6 hover:shadow-xl transition-all duration-300 group cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${stat.bgColor} group-hover:scale-110 transition-transform`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Barre de progression principale */}
        <div className="mb-8 glass-card rounded-2xl p-8 animate-slideUp">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Progression globale</h2>
          <ObjectiveProgressBar progress={progress} showLabel={true} size="lg" />
        </div>

        {/* Graphiques */}
        <div className="mb-8 glass-card rounded-2xl overflow-hidden animate-slideUp">
          <div className="px-8 py-6 border-b border-white/10 bg-gradient-to-r from-gray-50/50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Évolution</h3>
                <p className="text-sm text-gray-500 mt-1">Suivi de la progression dans le temps</p>
              </div>
              <div className="flex gap-1 bg-gray-100/80 rounded-xl p-1">
                <button
                  onClick={() => setChartType('line')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    chartType === 'line'
                      ? 'bg-white text-gray-800 shadow-md'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Lignes
                </button>
                <button
                  onClick={() => setChartType('bar')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    chartType === 'bar'
                      ? 'bg-white text-gray-800 shadow-md'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Barres
                </button>
              </div>
            </div>
          </div>
          <div className="p-8">
            {evolutionData.length === 0 ? (
              <div className="h-80 flex items-center justify-center text-gray-400">
                Aucune donnée d'évolution
              </div>
            ) : chartType === 'line' ? (
              <ResponsiveContainer width="100%" height={380}>
                <LineChart data={evolutionData}>
                  <defs>
                    <linearGradient id="colorRealized" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={typeConfig?.realizedColor} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={typeConfig?.realizedColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip unit={typeConfig?.unit} />} />
                  <Legend />
                  <Area type="monotone" dataKey="realized" name="Réalisé" stroke={typeConfig?.realizedColor} fill="url(#colorRealized)" />
                  <Line type="monotone" dataKey="target" name="Objectif" stroke={typeConfig?.targetColor} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={380}>
                <BarChart data={evolutionData}>
                  <CartesianGrid stroke="#F1F5F9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <Tooltip content={<CustomTooltip unit={typeConfig?.unit} />} />
                  <Legend />
                  <Bar dataKey="realized" name="Réalisé" fill={typeConfig?.realizedColor} radius={[8, 8, 0, 0]} />
                  <Bar dataKey="target" name="Objectif" fill={typeConfig?.targetColor} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top Contributeurs */}
        <div className="glass-card rounded-2xl overflow-hidden animate-slideUp">
          <div className="px-8 py-6 border-b border-white/10 bg-gradient-to-r from-gray-50/50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Top Leads Contributeurs</h3>
                <p className="text-sm text-gray-500 mt-1">Meilleures performances pour cet objectif</p>
              </div>
              <Trophy className="h-6 w-6 text-amber-600" />
            </div>
          </div>
          <div className="p-8">
            {topContributors.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Aucun contributeur</p>
              </div>
            ) : (
              <div className="space-y-4">
                {topContributors.slice(0, 5).map((contributor, idx) => {
                  const medals = [
                    { icon: Trophy, bg: 'from-amber-400 to-amber-500', text: 'text-white' },
                    { icon: Award, bg: 'from-gray-400 to-gray-500', text: 'text-white' },
                    { icon: Award, bg: 'from-orange-400 to-orange-500', text: 'text-white' },
                  ];
                  const medalConfig = medals[idx] || { bg: 'from-gray-200 to-gray-300', text: 'text-gray-700' };
                  const MedalIcon = medalConfig.icon || Award;

                  return (
                    <div key={contributor.id || idx} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${medalConfig.bg} flex items-center justify-center shadow-md`}>
                          <MedalIcon className={`h-5 w-5 ${medalConfig.text}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{contributor.name}</p>
                          <p className="text-sm text-gray-500">{contributor.lead_title || 'Lead'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-600">
                          {formatObjectiveValue(objective.type, contributor.revenue)}
                        </p>
                        {contributor.converted_at && (
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(contributor.converted_at).toLocaleDateString('fr-FR')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
