import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from "../context/SettingsContext";
import {
  PlusCircle,
  CalendarDays,
  Eye,
  Search,
  Filter,
  LayoutGrid,
  LayoutList,
  TrendingUp,
  TrendingDown,
  Target,
  Users,
  CircleDollarSign,
  ChevronDown,
  Clock,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Activity,
  Settings2
} from 'lucide-react';
import {
  getObjectives,
  getObjectiveStats,
  getObjectiveEvolution,
  createObjective,
  updateObjective,
  deleteObjective,
  refreshSingleObjective,
  getObjectiveDetails,
} from '../services/objectiveService';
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
import useObjectiveTypes from '../hooks/useObjectiveTypes';
import ObjectivesTable from '../components/Objectives/ObjectivesTable';
import ObjectiveModal from '../components/Objectives/ObjectiveModal';
import DeleteConfirmModal from '../components/Objectives/DeleteConfirmModal';
import ObjectiveTypeManager from '../components/Objectives/ObjectiveTypeManager';

export default function ObjectivesList() {
  const navigate = useNavigate();
  const { types: OBJECTIVE_TYPES } = useObjectiveTypes();
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedObjective, setSelectedObjective] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showTypeManager, setShowTypeManager] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadObjectives = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getObjectives({ per_page: 100 });
      setObjectives(response.data.data.data || []);
    } catch (err) {
      console.error('Erreur chargement:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadObjectives();
  }, [loadObjectives]);

  const handleEdit = (objective) => {
    setSelectedObjective(objective);
    setShowEditModal(true);
    setActiveDropdown(null);
  };

  const handleDelete = (objective) => {
    setSelectedObjective(objective);
    setShowDeleteModal(true);
    setActiveDropdown(null);
  };

  const handleView = (objective) => {
    navigate(`/objectives/${objective.id}`);
  };

  const confirmDelete = async () => {
    if (!selectedObjective?.id) return;
    setDeleting(true);
    try {
      await deleteObjective(selectedObjective.id);
      await loadObjectives();
      setShowDeleteModal(false);
      setSelectedObjective(null);
    } catch (err) {
      console.error('Erreur suppression:', err);
    } finally {
      setDeleting(false);
    }
  };

  const handleObjectiveSuccess = async (id, payload, isEdit) => {
    try {
      if (isEdit) {
        await updateObjective(id, payload);
      } else {
        await createObjective(payload);
      }
      await loadObjectives();
    } catch (err) {
      console.error('Erreur:', err);
      throw err;
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'emerald';
    if (progress >= 50) return 'blue';
    return 'slate';
  };

  const getProgressClass = (progress) => {
    if (progress >= 80) return 'from-emerald-500 to-emerald-600';
    if (progress >= 50) return 'from-blue-500 to-indigo-600';
    return 'from-slate-400 to-slate-500';
  };

  // Statistiques
  const totalObjectives = objectives.length;
  const completedObjectives = objectives.filter(obj => obj.status === 'completed').length;
  const inProgressObjectives = objectives.filter(obj => obj.status === 'in_progress').length;
  const totalTargetAmount = objectives.reduce((sum, obj) => sum + (obj.target_amount || 0), 0);
  const totalCurrentAmount = objectives.reduce((sum, obj) => sum + (obj.current_amount || 0), 0);
  const globalProgress = totalTargetAmount > 0 ? Math.round((totalCurrentAmount / totalTargetAmount) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-100/30 to-indigo-100/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-slate-100/40 to-blue-100/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-8">
        {/* Header avec statistiques */}
        <div className="mb-8 animate-slideUp">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-200 flex items-center justify-center">
                  <Target className="h-5 w-5 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-slate-800">
                  {t('objectives.title')}
                </h1>
              </div>
              <p className="text-sm text-slate-500 ml-12">{t('objectives.description')}</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowTypeManager(true)}
                className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all duration-200 text-sm"
              >
                <Settings2 className="h-4 w-4" />
                Types
              </button>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-200/50 transition-all duration-300 hover:scale-105 group"
              >
                <PlusCircle className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
                Nouvel objectif
              </button>
            </div>
          </div>

          {/* Stats Cards - Style professionnel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {/* Total objectifs */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-500">{t('objectives.total')}</span>
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-sm">
                  <FolderKanban className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-800">{totalObjectives}</p>
              <p className="text-xs text-slate-400 mt-1">{t('objectives.active')}</p>
            </div>

            {/* Terminés */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-500">{t('objectives.completed')}</span>
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-sm">
                  <Trophy className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-800">{completedObjectives}</p>
              <p className="text-xs text-slate-400 mt-1">{t('objectives.achieved')}</p>
            </div>

            {/* En cours */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-500">{t('objectives.in_progress')}</span>
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-sm">
                  <Activity className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-800">{inProgressObjectives}</p>
              <p className="text-xs text-slate-400 mt-1">{t('objectives.in_progress')}</p>
            </div>

            {/* Progression globale */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-500">{t('objectives.global_progress')}</span>
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-sm">
                  <Gauge className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className={`text-2xl font-bold ${
                globalProgress >= 80 ? 'text-emerald-600' : 
                globalProgress >= 50 ? 'text-blue-600' : 
                'text-slate-500'
              }`}>
                {globalProgress}%
              </p>
              <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full bg-gradient-to-r ${getProgressClass(globalProgress)} transition-all duration-700`}
                  style={{ width: `${globalProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recherche et filtres - Version professionnelle */}
        <div className="mb-8 bg-white rounded-2xl p-5 shadow-sm border border-slate-100 animate-slideUp">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder={t('objectives.search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all text-slate-700 placeholder:text-slate-400"
              />
            </div>

            <div className="flex gap-3">
              <div className="relative">
                <select
                  value={typeFilter || ''}
                  onChange={(e) => setTypeFilter(e.target.value || null)}
                  className="pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 appearance-none cursor-pointer text-slate-700"
                >
                  <option value="">{t('objectives.all_types')}</option>
                  {Object.entries(OBJECTIVE_TYPES).filter(([key]) => !['conversion', 'new_clients'].includes(key)).map(([key, config]) => (
                    <option key={key} value={key}>{config.title}</option>
                  ))}
                </select>
                <Filter className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>

              <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2.5 rounded-lg transition-all duration-200 ${
                    viewMode === 'table' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                  }`}
                  title={t('objectives.table_view')}
                >
                  <LayoutList className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`p-2.5 rounded-lg transition-all duration-200 ${
                    viewMode === 'cards' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                  }`}
                  title={t('objectives.card_view')}
                >
                  <LayoutGrid className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu principal - Version améliorée */}
        {viewMode === 'table' ? (
          <div className="animate-slideUp">
            <ObjectivesTable
              objectives={objectives}
              loading={loading}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDelete}
              searchTerm={searchTerm}
              typeFilter={typeFilter}
            />
          </div>
        ) : (
          <div className="animate-slideUp">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-12 w-12 bg-slate-200 rounded-xl"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-slate-200 rounded w-32 mb-2"></div>
                        <div className="h-3 bg-slate-200 rounded w-20"></div>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-200 rounded mb-3"></div>
                    <div className="h-4 bg-slate-200 rounded w-24 mb-2"></div>
                    <div className="h-4 bg-slate-200 rounded w-28"></div>
                  </div>
                ))}
              </div>
            ) : objectives.filter(obj => {
              const matchesSearch = obj.title.toLowerCase().includes(searchTerm.toLowerCase());
              const matchesType = !typeFilter || obj.type === typeFilter;
              return matchesSearch && matchesType;
            }).length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-10 w-10 text-slate-300" />
                </div>
                <p className="text-slate-500 font-medium">{t('objectives.no_objectives')}</p>
                <p className="text-sm text-slate-400 mt-1">{t('objectives.search_hint')}</p>
                <PermissionGuard action="create"><button 
                  onClick={() => setShowCreateModal(true)}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition-all"
                >
                  <PlusCircle className="h-4 w-4" />
                  {t('objectives.create_first')}
                </button></PermissionGuard>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {objectives
                  .filter(obj => {
                    const matchesSearch = obj.title.toLowerCase().includes(searchTerm.toLowerCase());
                    const matchesType = !typeFilter || obj.type === typeFilter;
                    return matchesSearch && matchesType;
                  })
                  .map((objective) => {
                    const typeConfig = OBJECTIVE_TYPES[objective.type];
                    const progress = objective.target_amount > 0
                      ? Math.min(Math.round((objective.current_amount / objective.target_amount) * 100), 100)
                      : 0;
                    const Icon = typeConfig?.icon;
                    const progressColor = getProgressColor(progress);
                    
                    const statusConfig = {
                    completed: { icon: CheckCircle2, text: t('objectives.completed'), class: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                    in_progress: { icon: Activity, text: t('objectives.in_progress'), class: 'bg-blue-50 text-blue-700 border-blue-200' },
                    pending: { icon: Clock, text: t('objectives.pending'), class: 'bg-amber-50 text-amber-700 border-amber-200' }
                    };
                    const StatusIcon = statusConfig[objective.status]?.icon || AlertCircle;

                    return (
                      <div
                        key={objective.id}
                        className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border border-slate-100 overflow-hidden relative"
                        onClick={() => handleView(objective)}
                      >
                        {/* Barre colorée en haut */}
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${typeConfig?.gradient || 'from-blue-500 to-indigo-500'} transform origin-left transition-transform duration-300 group-hover:scale-x-105`} />
                        
                        <div className="p-5">
                          {/* En-tête avec plus d'icones */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 rounded-xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 bg-slate-100">
                                {Icon ? <Icon className="h-6 w-6 text-slate-600" /> : <Target className="h-6 w-6 text-slate-500" />}
                              </div>
                              <div>
                                <h3 className="font-semibold text-slate-800 line-clamp-1 flex items-center gap-2">
                                  {objective.title}
                                  {objective.is_priority && <Sparkles className="h-4 w-4 text-amber-500" />}
                                  {objective.mode === 'team' && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-semibold border border-purple-200">
                                      <Users className="h-2.5 w-2.5" />
                                      Équipe
                                    </span>
                                  )}
                                </h3>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs text-slate-500 flex items-center gap-1">
                                    {Icon && <Icon className="h-3 w-3" />}
                                    {typeConfig?.title}
                                  </span>
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${statusConfig[objective.status]?.class || 'bg-slate-100 text-slate-700'}`}>
                                    <StatusIcon className="h-2.5 w-2.5" />
                                    {statusConfig[objective.status]?.text || objective.status}
                                  </span>
                                  {objective.mode === 'team' && objective.users?.length > 0 && (
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                      <Users className="h-2.5 w-2.5" />
                                      {objective.users.length}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveDropdown(activeDropdown === objective.id ? null : objective.id);
                                }}
                                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                              >
                                <MoreHorizontal className="h-5 w-5" />
                              </button>
                              {activeDropdown === objective.id && (
                                <div ref={dropdownRef} className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-slate-100 py-1 min-w-[120px] z-10 animate-fadeIn">
                                  <PermissionGuard action="edit"><button
                                    onClick={(e) => { e.stopPropagation(); handleEdit(objective); }}
                                    className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                  >
                                    <Edit2 className="h-4 w-4" />
                                    {t('common.edit')}
                                  </button></PermissionGuard>
                                  <PermissionGuard action="delete"><button
                                    onClick={(e) => { e.stopPropagation(); handleDelete(objective); }}
                                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    {t('common.delete')}
                                  </button></PermissionGuard>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Progression */}
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-600 flex items-center gap-1">
                                  <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                                  {t('objectives.progress_label')}
                                </span>
                                <span className={`font-semibold ${
                                  progress >= 80 ? 'text-emerald-600' : 
                                  progress >= 50 ? 'text-blue-600' : 
                                  'text-slate-500'
                                }`}>
                                  {progress}%
                                </span>
                              </div>
                              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-700 bg-gradient-to-r ${getProgressClass(progress)}`}
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-slate-500 flex items-center gap-1">
                                  <CircleDollarSign className="h-3.5 w-3.5 text-slate-400" />
                                  {t('objectives.achieved')}
                                </span>
                                <span className="font-semibold text-slate-800">                                {objective.current_amount.toLocaleString('fr-FR')} {t('common.mad')}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500 flex items-center gap-1">
                                  <Target className="h-3.5 w-3.5 text-slate-400" />
                                  {t('objectives.target_label')}
                                </span>
                                <span className="font-semibold text-slate-800">                                {objective.target_amount.toLocaleString('fr-FR')} {t('common.mad')}</span>
                              </div>
                            </div>
                          </div>

                          {/* Période avec icones calendrier */}
                          <div className="mt-3 pt-3 border-t border-slate-100">
                            <div className="flex items-center justify-between text-xs text-slate-400">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-slate-400" />
                                <span>                                  {fd(objective.start_date)}</span>
                              </div>
                              <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-all text-blue-500" />
                              <div className="flex items-center gap-1">
                                <span>{fd(objective.end_date)}</span>
                                <Calendar className="h-3 w-3 text-slate-400" />
                              </div>
                            </div>
                          </div>

                          {/* Badge supplémentaire si objectif atteint */}
                          {objective.status === 'completed' && (
                            <div className="mt-3 flex justify-end">
                              <div className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 rounded-lg border border-emerald-100">
                                <Award className="h-3 w-3 text-emerald-500" />
                                <span className="text-xs font-medium text-emerald-600">{t('objectives.achieved')}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modales */}
      <ObjectiveModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleObjectiveSuccess}
      />

      <ObjectiveModal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setSelectedObjective(null); }}
        onSuccess={handleObjectiveSuccess}
        objectiveToEdit={selectedObjective}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => { setShowDeleteModal(false); setSelectedObjective(null); }}
        onConfirm={confirmDelete}
        objectiveTitle={selectedObjective?.title}
        loading={deleting}
      />

      <ObjectiveTypeManager
        isOpen={showTypeManager}
        onClose={() => setShowTypeManager(false)}
      />

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}