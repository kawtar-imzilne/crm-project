// components/Activities/PipelineHistory.jsx

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, User, Calendar, Clock, MessageCircle, 
  AlertCircle, CheckCircle, ArrowRight, Eye, ChevronDown,
  TrendingUp, RefreshCw, Filter, X, MoveRight, 
  Target, Award, Briefcase, UserCheck,
  Phone, Mail, Users, CalendarDays, Timer,
  Download, Share2, Star, List, FileText
} from 'lucide-react';
import api from '../../services/api';

// Configuration professionnelle des statuts
const STATUS_CONFIG = {
  new: { 
    label: 'Nouveau', 
    icon: Star,
    color: '#3B82F6',
    bgColor: '#EFF6FF',
    textColor: '#1E40AF',
    borderColor: '#BFDBFE',
    step: 1
  },
  contacted: { 
    label: 'Contacté', 
    icon: Phone,
    color: '#06B6D4',
    bgColor: '#ECFEFF',
    textColor: '#155E75',
    borderColor: '#A5F3FC',
    step: 2
  },
  negotiation: { 
    label: 'Négociation', 
    icon: TrendingUp,
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    textColor: '#4C1D95',
    borderColor: '#DDD6FE',
    step: 3
  },
  proposal: {
    label: 'Proposition',
    icon: FileText,
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    textColor: '#92400E',
    borderColor: '#FDE68A',
    step: 4
  },
  converted: { 
    label: 'Converti', 
    icon: Award,
    color: '#10B981',
    bgColor: '#ECFDF5',
    textColor: '#065F46',
    borderColor: '#A7F3D0',
    step: 5
  },
  lost: { 
    label: 'Perdu', 
    icon: AlertCircle,
    color: '#EF4444',
    bgColor: '#FEF2F2',
    textColor: '#991B1B',
    borderColor: '#FECACA',
    step: 0
  }
};

const STAGE_NAMES = {
  'Nouveau': 'new',
  'Contacté': 'contacted',
  'Négociation': 'negotiation',
  'Proposition': 'proposal',
  'Converti': 'converted',
  'Perdu': 'lost'
};

export default function PipelineHistory({ leadId, onClose, leadName, createdAt, convertedAt }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedItem, setExpandedItem] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('timeline');

  // Calcul de la durée totale
  const calculateTotalDuration = () => {
    if (!convertedAt) return null;
    const start = new Date(createdAt);
    const end = new Date(convertedAt);
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const totalDays = calculateTotalDuration();

  useEffect(() => {
    fetchHistory();
  }, [leadId]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/pipeline/leads/${leadId}/history`);
      
      const historyData = (response.data.data || []).map(item => ({
        id: item.id,
        from_stage_id: item.from_stage_id,
        to_stage_id: item.to_stage_id,
        from_stage_name: item.from_stage?.name || getStageNameFromId(item.from_stage_id),
        to_stage_name: item.to_stage?.name || getStageNameFromId(item.to_stage_id),
        description: item.description,
        user: item.user?.name || 'Système',
        user_id: item.user_id,
        created_at: item.created_at,
        formatted_date: new Date(item.created_at).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }),
        formatted_time: new Date(item.created_at).toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        formatted_datetime: new Date(item.created_at).toLocaleString('fr-FR')
      }));
      
      setHistory(historyData);
    } catch (error) {
      console.error('Erreur chargement historique:', error);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const getStageNameFromId = (stageId) => {
    const stageMap = {
      1: 'Nouveau',
      2: 'Contacté',
      3: 'Négociation',
      4: 'Proposition',
      5: 'Converti',
      6: 'Perdu'
    };
    return stageMap[stageId] || 'Étape inconnue';
  };

  const getStatusKey = (stageName) => {
    return STAGE_NAMES[stageName] || stageName?.toLowerCase() || 'new';
  };

  const getStageConfig = (stageName) => {
    const key = getStatusKey(stageName);
    return STATUS_CONFIG[key] || STATUS_CONFIG.new;
  };

  const filteredHistory = filter === 'all' 
    ? history 
    : history.filter(item => {
        const fromKey = getStatusKey(item.from_stage_name);
        const toKey = getStatusKey(item.to_stage_name);
        return fromKey === filter || toKey === filter;
      });

  const exportHistory = () => {
    const csvData = filteredHistory.map(item => ({
      'Date': item.formatted_datetime,
      'De': item.from_stage_name,
      'Vers': item.to_stage_name,
      'Modifié par': item.user,
      'Description': item.description || ''
    }));
    
    const headers = Object.keys(csvData[0] || {});
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `historique_pipeline_${leadName || 'lead'}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg overflow-hidden w-full border border-gray-200">
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500 text-sm">Chargement de l'historique...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden w-full border border-gray-200">
      {/* En-tête */}
      <div className="border-b border-gray-200 px-6 py-4 bg-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <History className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <h3 className="text-gray-900 font-semibold text-lg">Historique du pipeline</h3>
              <p className="text-gray-500 text-sm mt-0.5">{leadName || 'Lead'}</p>
            </div>
          </div>
          
          {/* Barre d'actions */}
          <div className="flex items-center gap-1">
            <div className="flex border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('timeline')}
                className={`p-1.5 px-3 text-sm transition-colors ${
                  viewMode === 'timeline' 
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' 
                    : 'bg-white text-gray-500 hover:bg-gray-50'
                }`}
                title="Vue chronologique"
              >
                Chronologique
              </button>
              <button
                onClick={() => setViewMode('compact')}
                className={`p-1.5 px-3 text-sm transition-colors ${
                  viewMode === 'compact' 
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' 
                    : 'bg-white text-gray-500 hover:bg-gray-50'
                }`}
                title="Vue compacte"
              >
                Compacte
              </button>
            </div>
            
            <button
              onClick={exportHistory}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Exporter"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-1.5 rounded-lg transition-colors ${
                showFilters ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
              title="Filtrer"
            >
              <Filter className="w-4 h-4" />
            </button>
            <button
              onClick={fetchHistory}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Actualiser"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-gray-200 mx-1"></div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Filtres */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-4"
            >
              <div className="pt-3 border-t border-gray-100">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      filter === 'all' 
                        ? 'bg-gray-900 text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Tous
                  </button>
                  {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                    <button
                      key={key}
                      onClick={() => setFilter(key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${
                        filter === key 
                          ? 'text-white' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                      style={filter === key ? { backgroundColor: config.color } : {}}
                    >
                      <config.icon className="w-3 h-3" />
                      {config.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Durée totale */}
        {totalDays && (
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 text-sm">Durée totale dans le pipeline</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-gray-900 font-semibold">{totalDays} jours</span>
              <span className="text-gray-400 text-xs">
                Créé le {new Date(createdAt).toLocaleDateString('fr-FR')}
                {convertedAt && ` • Converti le ${new Date(convertedAt).toLocaleDateString('fr-FR')}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Contenu principal - PLEINE LARGEUR */}
      <div className="max-h-[500px] overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <History className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">Aucun historique</p>
            <p className="text-gray-400 text-sm mt-1">Aucun changement de statut enregistré</p>
          </div>
        ) : viewMode === 'timeline' ? (
          <div className="py-6 px-6">
            <div className="relative w-full">
              {/* Ligne chronologique */}
              <div className="absolute left-[17px] top-0 bottom-0 w-px bg-gray-200"></div>
              
              <div className="space-y-5 w-full">
                {filteredHistory.map((item, index) => {
                  const isExpanded = expandedItem === item.id;
                  const toKey = getStatusKey(item.to_stage_name);
                  const fromConfig = getStageConfig(item.from_stage_name);
                  const toConfig = getStageConfig(item.to_stage_name);
                  const FromIcon = fromConfig.icon;
                  const ToIcon = toConfig.icon;
                  const isPositiveChange = toKey === 'converted';
                  const isNegativeChange = toKey === 'lost';
                  
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative flex gap-4 w-full"
                    >
                      {/* Icône de timeline */}
                      <div className="relative z-10 flex-shrink-0">
                        <div 
                          className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
                          style={{ backgroundColor: toConfig.color + '15' }}
                        >
                          {isPositiveChange ? (
                            <CheckCircle className="w-4 h-4" style={{ color: toConfig.color }} />
                          ) : isNegativeChange ? (
                            <AlertCircle className="w-4 h-4" style={{ color: toConfig.color }} />
                          ) : (
                            <MoveRight className="w-4 h-4" style={{ color: toConfig.color }} />
                          )}
                        </div>
                      </div>

                      {/* Carte de contenu - PLEINE LARGEUR */}
                      <div className="flex-1 pb-2 min-w-0">
                        <div className="bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow w-full">
                          <div className="p-4">
                            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-gray-600">{item.from_stage_name}</span>
                                <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                                <span className="text-sm font-semibold" style={{ color: toConfig.color }}>{item.to_stage_name}</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-gray-400">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{item.formatted_date}</span>
                                <Clock className="w-3.5 h-3.5 ml-1" />
                                <span>{item.formatted_time}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 rounded-md px-3 py-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span>{item.user}</span>
                            </div>
                            
                            {item.description && (
                              <div className="mt-3">
                                <button
                                  onClick={() => setExpandedItem(isExpanded ? null : item.id)}
                                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{isExpanded ? 'Masquer' : 'Afficher'} les détails</span>
                                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                </button>
                                
                                <AnimatePresence>
                                  {isExpanded && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      className="mt-2 overflow-hidden"
                                    >
                                      <div className="bg-gray-50 rounded-md p-3 text-sm text-gray-600 border border-gray-100">
                                        {item.description}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          // Vue compacte - PLEINE LARGEUR
          <div className="divide-y divide-gray-100 w-full">
            {filteredHistory.map((item, index) => {
              const toConfig = getStageConfig(item.to_stage_name);
              const ToIcon = toConfig.icon;
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.02 }}
                  className="px-6 py-3 hover:bg-gray-50 transition-colors w-full"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex-shrink-0">
                        <ToIcon className="w-4 h-4" style={{ color: toConfig.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-sm flex-wrap">
                          <span className="font-medium text-gray-900">{item.user}</span>
                          <span className="text-gray-400 text-xs">•</span>
                          <span className="text-gray-500 text-xs">{item.formatted_time}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5 truncate">
                          {item.from_stage_name} → {item.to_stage_name}
                        </p>
                      </div>
                      <div className="text-xs text-gray-400 flex-shrink-0">
                        {item.formatted_date}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pied de page */}
      <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
        <div className="flex items-center justify-between text-xs text-gray-500 flex-wrap gap-2">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Converti: {history.filter(h => getStatusKey(h.to_stage_name) === 'converted').length}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              Perdu: {history.filter(h => getStatusKey(h.to_stage_name) === 'lost').length}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              En progression: {history.filter(h => !['converted', 'lost'].includes(getStatusKey(h.to_stage_name))).length}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span>{filteredHistory.length} changement{filteredHistory.length > 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>
    </div>
  );
}