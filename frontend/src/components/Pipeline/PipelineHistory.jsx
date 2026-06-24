// components/Activities/PipelineHistory.jsx

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, User, Calendar, Clock, MessageCircle, 
  AlertCircle, CheckCircle, ArrowRight, Eye, ChevronDown,
  TrendingUp, RefreshCw, Filter, X, MoveRight, 
  Target, Award, Briefcase, UserCheck,
  Phone, Mail, Users, CalendarDays, Timer,
  Download, Share2, Star, List, FileText, Zap,
  Sparkles, Rocket, Crown, Gem, Shield
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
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
    gradient: 'from-blue-500 to-blue-600',
    step: 1
  },
  contacted: { 
    label: 'Contacté', 
    icon: Phone,
    color: '#06B6D4',
    bgColor: '#ECFEFF',
    textColor: '#155E75',
    borderColor: '#A5F3FC',
    gradient: 'from-cyan-500 to-cyan-600',
    step: 2
  },
  negotiation: { 
    label: 'Négociation', 
    icon: TrendingUp,
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    textColor: '#4C1D95',
    borderColor: '#DDD6FE',
    gradient: 'from-purple-500 to-purple-600',
    step: 3
  },
  proposal: {
    label: 'Proposition',
    icon: FileText,
    color: '#F59E0B',
    bgColor: '#FFFBEB',
    textColor: '#92400E',
    borderColor: '#FDE68A',
    gradient: 'from-amber-500 to-amber-600',
    step: 4
  },
  converted: { 
    label: 'Converti', 
    icon: Award,
    color: '#10B981',
    bgColor: '#ECFDF5',
    textColor: '#065F46',
    borderColor: '#A7F3D0',
    gradient: 'from-emerald-500 to-emerald-600',
    step: 5
  },
  lost: { 
    label: 'Perdu', 
    icon: AlertCircle,
    color: '#EF4444',
    bgColor: '#FEF2F2',
    textColor: '#991B1B',
    borderColor: '#FECACA',
    gradient: 'from-red-500 to-red-600',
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
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full border border-gray-100 dark:bg-slate-800/40 dark:border-slate-700/50">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-6 w-6 rounded-full bg-indigo-100 animate-pulse dark:bg-indigo-900/40"></div>
              </div>
            </div>
            <p className="text-gray-500 text-sm font-medium dark:text-slate-400">Chargement de l'historique...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full border border-gray-100 dark:bg-slate-800/40 dark:border-slate-700/50">
      {/* En-tête avec dégradé */}
      <div className="relative bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-5">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
              <History className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">Historique du pipeline</h3>
              <p className="text-white/70 text-sm mt-0.5">{leadName || 'Lead'}</p>
            </div>
          </div>
          
          {/* Barre d'actions */}
          <div className="flex items-center gap-2">
            <div className="flex bg-white/20 backdrop-blur-sm rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                  viewMode === 'timeline' 
                    ? 'bg-white text-indigo-600' 
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                Chronologique
              </button>
              <button
                onClick={() => setViewMode('compact')}
                className={`px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                  viewMode === 'compact' 
                    ? 'bg-white text-indigo-600' 
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                Compacte
              </button>
            </div>
            
            <button
              onClick={exportHistory}
              className="p-2 bg-white/20 backdrop-blur-sm rounded-xl text-white/80 hover:text-white hover:bg-white/30 transition-all duration-200"
              title="Exporter"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-xl transition-all duration-200 ${
                showFilters 
                  ? 'bg-white text-indigo-600' 
                  : 'bg-white/20 backdrop-blur-sm text-white/80 hover:text-white hover:bg-white/30'
              }`}
              title="Filtrer"
            >
              <Filter className="w-4 h-4" />
            </button>
            <button
              onClick={fetchHistory}
              className="p-2 bg-white/20 backdrop-blur-sm rounded-xl text-white/80 hover:text-white hover:bg-white/30 transition-all duration-200"
              title="Actualiser"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-white/20 backdrop-blur-sm rounded-xl text-white/80 hover:text-white hover:bg-white/30 transition-all duration-200"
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
              <div className="pt-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
filter === 'all' 
                         ? 'bg-white text-indigo-600 shadow-md dark:bg-slate-800 dark:text-indigo-400' 
                         : 'bg-white/20 backdrop-blur-sm text-white/80 hover:text-white hover:bg-white/30'
                    }`}
                  >
                    Tous
                  </button>
                  {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                    <button
                      key={key}
                      onClick={() => setFilter(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
filter === key 
                           ? 'bg-white shadow-md dark:bg-slate-800' 
                           : 'bg-white/20 backdrop-blur-sm text-white/80 hover:text-white hover:bg-white/30'
                      }`}
                      style={filter === key ? { color: config.color } : {}}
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
          <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-white/60" />
              <span className="text-white/80 text-sm">Durée totale dans le pipeline</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-white font-semibold">{totalDays} jours</span>
              <span className="text-white/50 text-xs">
                Créé le {new Date(createdAt).toLocaleDateString('fr-FR')}
                {convertedAt && ` • Converti le ${new Date(convertedAt).toLocaleDateString('fr-FR')}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Contenu principal */}
      <div className="max-h-[500px] overflow-y-auto bg-gradient-to-b from-gray-50 to-white dark:from-slate-900 dark:to-slate-950">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4 dark:from-slate-700/50 dark:to-slate-800/50">
<History className="w-10 h-10 text-gray-400 dark:text-slate-500" />
             </div>
            <p className="text-gray-500 font-medium dark:text-slate-300">Aucun historique</p>
            <p className="text-gray-400 text-sm mt-1 dark:text-slate-400">Aucun changement de statut enregistré pour ce lead</p>
          </div>
        ) : viewMode === 'timeline' ? (
          <div className="py-8 px-6">
            <div className="relative w-full">
              {/* Ligne chronologique avec dégradé */}
              <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-200 via-gray-200 to-gray-200 rounded-full dark:from-indigo-800 dark:via-slate-700 dark:to-slate-700"></div>
              
              <div className="space-y-6 w-full">
                {filteredHistory.map((item, index) => {
                  const isExpanded = expandedItem === item.id;
                  const toKey = getStatusKey(item.to_stage_name);
                  const fromConfig = getStageConfig(item.from_stage_name);
                  const toConfig = getStageConfig(item.to_stage_name);
                  const isPositiveChange = toKey === 'converted';
                  const isNegativeChange = toKey === 'lost';
                  
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative flex gap-4 w-full group"
                    >
                      {/* Icône de timeline avec animation */}
                      <div className="relative z-10 flex-shrink-0">
                        <motion.div 
                          whileHover={{ scale: 1.1 }}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg bg-gradient-to-r ${toConfig.gradient}`}
                        >
                          {isPositiveChange ? (
                            <CheckCircle className="w-5 h-5 text-white" />
                          ) : isNegativeChange ? (
                            <AlertCircle className="w-5 h-5 text-white" />
                          ) : (
                            <MoveRight className="w-5 h-5 text-white" />
                          )}
                        </motion.div>
                      </div>

                      {/* Carte de contenu */}
                      <div className="flex-1 pb-2 min-w-0">
                        <motion.div 
                          whileHover={{ y: -2 }}
                          className="bg-white border border-gray-100 rounded-xl hover:shadow-lg transition-all duration-300 w-full dark:bg-slate-800/40 dark:border-slate-700/50"
                        >
                          <div className="p-5">
                            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
                              <div className="flex items-center gap-3">
<span className="text-sm font-medium text-gray-500 dark:text-slate-400">{item.from_stage_name}</span>
                                 <ArrowRight className="w-4 h-4 text-gray-300 dark:text-slate-600" />
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-semibold bg-gradient-to-r ${toConfig.gradient} text-white shadow-sm`}>
                                  {item.to_stage_name}
                                </div>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-full dark:text-slate-400 dark:bg-slate-700/30">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{item.formatted_date}</span>
                                <Clock className="w-3.5 h-3.5 ml-1" />
                                <span>{item.formatted_time}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 rounded-xl px-4 py-2.5 dark:text-slate-300 dark:bg-slate-700/30">
                              <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center dark:bg-indigo-900/40">
                                 <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                              </div>
                              <span className="font-medium">{item.user}</span>
                            </div>
                            
                            {item.description && (
                              <div className="mt-4">
                                <button
                                  onClick={() => setExpandedItem(isExpanded ? null : item.id)}
                                  className="flex items-center gap-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{isExpanded ? 'Masquer les détails' : 'Afficher les détails'}</span>
                                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                                </button>
                                
                                <AnimatePresence>
                                  {isExpanded && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      className="mt-3 overflow-hidden"
                                    >
                                      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 text-sm text-gray-700 border border-indigo-100 dark:from-slate-800/50 dark:to-slate-900/50 dark:text-slate-300 dark:border-indigo-900/40">
                                        <div className="flex items-start gap-2">
                                          <FileText className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                                          <p>{item.description}</p>
                                        </div>
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          // Vue compacte améliorée
          <div className="divide-y divide-gray-100 w-full dark:divide-slate-700/50">
            {filteredHistory.map((item, index) => {
              const toConfig = getStageConfig(item.to_stage_name);
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.02 }}
                  className="group hover:bg-gradient-to-r hover:from-indigo-50 hover:to-transparent transition-all duration-300 dark:hover:from-indigo-900/20 dark:hover:to-transparent"
                >
                  <div className="px-6 py-4">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${toConfig.gradient} flex items-center justify-center shadow-md flex-shrink-0`}>
                          <toConfig.icon className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-sm flex-wrap">
<span className="font-semibold text-gray-900 dark:text-white">{item.user}</span>
                             <span className="text-gray-300 text-xs dark:text-slate-600">•</span>
                             <span className="text-gray-500 text-xs dark:text-slate-400">{item.formatted_time}</span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1 dark:text-slate-300">
                            <span className="font-medium">{item.from_stage_name}</span>
                            <ArrowRight className="w-3 h-3 inline mx-1 text-gray-400 dark:text-slate-500" />
                            <span className="font-semibold" style={{ color: toConfig.color }}>{item.to_stage_name}</span>
                          </p>
                        </div>
                        <div className="text-xs text-gray-400 flex-shrink-0 bg-gray-50 px-2 py-1 rounded-full dark:text-slate-400 dark:bg-slate-700/30">
                          {item.formatted_date}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pied de page avec statistiques */}
      <div className="border-t border-gray-100 px-6 py-4 bg-white dark:border-slate-700/50 dark:bg-slate-800/40">
        <div className="flex items-center justify-between text-sm flex-wrap gap-3">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600"></div>
              <span className="text-gray-600 dark:text-slate-300">Converti: <span className="font-semibold text-gray-900 dark:text-white">{history.filter(h => getStatusKey(h.to_stage_name) === 'converted').length}</span></span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-red-500 to-red-600"></div>
              <span className="text-gray-600 dark:text-slate-300">Perdu: <span className="font-semibold text-gray-900 dark:text-white">{history.filter(h => getStatusKey(h.to_stage_name) === 'lost').length}</span></span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-blue-600"></div>
              <span className="text-gray-600 dark:text-slate-300">En progression: <span className="font-semibold text-gray-900 dark:text-white">{history.filter(h => !['converted', 'lost'].includes(getStatusKey(h.to_stage_name))).length}</span></span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-gray-500 bg-gray-50 px-3 py-1 rounded-full dark:text-slate-400 dark:bg-slate-700/30">
            <Zap className="w-3.5 h-3.5" />
            <span className="text-sm font-medium">{filteredHistory.length} changement{filteredHistory.length > 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>
    </div>
  );
}