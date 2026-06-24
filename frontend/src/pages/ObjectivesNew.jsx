import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from "../context/SettingsContext";
import {
  PlusCircle,
  CalendarDays,
  RefreshCw,
  ChevronDown,
  Target,
  Eye,
  Search,
  Filter,
  LayoutGrid,
  LayoutList,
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

// Composant KPI Cards simplifié
const ObjectiveKPICard = ({ objective, typeConfig, t }) => {
  const progress = objective.target_amount > 0
    ? Math.min(Math.round((objective.current_amount / objective.target_amount) * 100), 100)
    : 0;
  const Icon = typeConfig?.icon;

  return (
    <div className="glass-card rounded-2xl p-6 hover:shadow-xl transition-all duration-300 group cursor-pointer hover:-translate-y-1">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="h-12 w-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: typeConfig?.bgColor }}
          >
            {Icon && <Icon className="h-6 w-6" style={{ color: typeConfig?.textColor }} />}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {objective.title}
            </h3>
            <p className="text-xs text-gray-500">{typeConfig?.title}</p>
          </div>
        </div>
        <Eye className="h-4 w-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">{t('objectives.progress_label')}</span>
            <span className="font-semibold text-gray-900">{progress}%</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r transition-all duration-500`}
              style={{
                width: `${Math.min(progress, 100)}%`,
                background: `linear-gradient(to right, ${typeConfig?.realizedColor}, ${typeConfig?.color})`
              }}
            />
          </div>
        </div>

        <div className="pt-3 border-t border-gray-100 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">{t('objectives.actual')}</span>
            <span className="font-semibold" style={{ color: typeConfig?.realizedColor }}>
              {objective.current_amount.toLocaleString('fr-FR')} {typeConfig?.unit}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">{t('objectives.target_label')}</span>
            <span className="font-semibold text-gray-900">
              {objective.target_amount.toLocaleString('fr-FR')} {typeConfig?.unit}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="flex-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 py-2 rounded-lg transition-colors"
        >
          {t('common.edit')}
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="flex-1 text-xs font-semibold text-red-600 hover:bg-red-50 py-2 rounded-lg transition-colors"
        >
          {t('common.delete')}
        </button>
      </div>
    </div>
  );
};

export default function ObjectivesNew() {
  const navigate = useNavigate();
  const { types: OBJECTIVE_TYPES } = useObjectiveTypes();

  // State
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' ou 'table'
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState(null);
  const [dateFilter, setDateFilter] = useState('month');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedObjective, setSelectedObjective] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showTypeManager, setShowTypeManager] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef(null);

  // Charger objectifs
  const loadObjectives = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getObjectives({ per_page: 100 });
      const list = response.data.data.data || [];
      setObjectives(list);
    } catch (err) {
      console.error('Erreur chargement objectifs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadObjectives();
  }, [loadObjectives]);

  // Fermer date picker au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Gestion modales
  const handleEdit = (objective) => {
    setSelectedObjective(objective);
    setShowEditModal(true);
  };

  const handleDelete = (objective) => {
    setSelectedObjective(objective);
    setShowDeleteModal(true);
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

  const getDateLabel = () => {
    const now = new Date();
    if (dateFilter === 'week') {
      const firstDay = new Date(now);
      firstDay.setDate(now.getDate() - now.getDay());
      return `Semaine du ${firstDay.getDate()}`;
    }
    if (dateFilter === 'year') return `Année ${now.getFullYear()}`;
    return now.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-emerald-200/30 to-teal-200/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center animate-slideUp">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-200 flex items-center justify-center">
                <Target className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-600 bg-clip-text text-transparent">
                {t('objectives.title')}
              </h1>
            </div>
            <p className="text-sm text-gray-500 ml-12">{t('objectives.description')}</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowTypeManager(true)}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all duration-200"
            >
              <Settings2 className="h-4 w-4" />
              Types
            </button>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-blue-200 transition-all duration-300 hover:scale-105 w-fit"
            >
              <PlusCircle className="h-5 w-5" />
              Nouvel objectif
            </button>
          </div>
        </div>

        {/* Barre de recherche et filtres */}
        <div className="mb-8 glass-card rounded-2xl p-6 space-y-4 animate-slideUp">
          <div className="flex items-center gap-4 flex-col md:flex-row">
            {/* Recherche */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={t('objectives.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Filtre par type */}
            <select
              value={typeFilter || ''}
              onChange={(e) => setTypeFilter(e.target.value || null)}
              className="px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400"
            >
              <option value="">{t('objectives.all_types')}</option>
              {Object.entries(OBJECTIVE_TYPES).filter(([key]) => !['conversion', 'new_clients'].includes(key)).map(([key, config]) => (
                <option key={key} value={key}>{config.title}</option>
              ))}
            </select>

            {/* Filtre date */}
            <div className="relative" ref={datePickerRef}>
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl hover:bg-white/80 transition-all"
              >
                <CalendarDays className="h-4 w-4" />
                <span className="text-sm">{getDateLabel()}</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${showDatePicker ? 'rotate-180' : ''}`} />
              </button>
              {showDatePicker && (
                <div className="absolute top-full right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 z-20 min-w-[150px]">
                  {['week', 'month', 'year'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => {
                        setDateFilter(filter);
                        setShowDatePicker(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium border-b border-gray-100 last:border-b-0"
                    >
                      {filter === 'week' ? t('common.this_week') : filter === 'month' ? t('common.this_month') : t('common.this_year')}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Modes de vue */}
            <div className="flex gap-2 bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'cards'
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title={t('objectives.card_view')}
              >
                <LayoutGrid className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title={t('objectives.table_view')}
              >
                <LayoutList className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Résumé des filtres actifs */}
          {(searchTerm || typeFilter) && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Filter className="h-4 w-4" />
              {t('common.active_filters')}:
              {searchTerm && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  {t('common.search')}: "{searchTerm}" ✕
                </span>
              )}
              {typeFilter && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  {t('common.type')}: {OBJECTIVE_TYPES[typeFilter].title} ✕
                </span>
              )}
            </div>
          )}
        </div>

        {/* Vue: Tableau ou Cartes */}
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
          <div className="animate-slideUp space-y-8">
            {/* Grille de résumés objectifs */}
            {objectives.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('objectives.title')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {objectives
                    .filter(obj => {
                      const matchesSearch = obj.title.toLowerCase().includes(searchTerm.toLowerCase());
                      const matchesType = !typeFilter || obj.type === typeFilter;
                      return matchesSearch && matchesType;
                    })
                    .map((objective) => {
                      const typeConfig = OBJECTIVE_TYPES[objective.type];
                      return (
                        <div key={objective.id} onClick={() => handleView(objective)}>
                          <ObjectiveKPICard objective={objective} typeConfig={typeConfig} t={t} />
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {objectives.length === 0 && !loading && (
              <div className="text-center py-16">
                <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-10 w-10 text-gray-300" />
                </div>
              <p className="text-gray-500 font-medium">{t('objectives.no_objectives')}</p>
              <p className="text-sm text-gray-400 mt-1">{t('objectives.create_first')}</p>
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
        onClose={() => {
          setShowEditModal(false);
          setSelectedObjective(null);
        }}
        onSuccess={handleObjectiveSuccess}
        objectiveToEdit={selectedObjective}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedObjective(null);
        }}
        onConfirm={confirmDelete}
        objectiveTitle={selectedObjective?.title}
        loading={deleting}
      />

      <ObjectiveTypeManager
        isOpen={showTypeManager}
        onClose={() => setShowTypeManager(false)}
      />
    </div>
  );
}
