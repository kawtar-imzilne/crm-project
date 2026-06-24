import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from "../context/SettingsContext";
import api from '../services/api';
import { getLeadActivities, updateActivityStatus, deleteActivity } from '../services/activityService';
import ActivityTimeline from '../components/Activities/ActivityTimeline';
import ActivityFormModal from '../components/Activities/ActivityFormModal';
import PipelineHistory from '../components/Pipeline/PipelineHistory';
import {
  ArrowLeft, Mail, Phone, MapPin, Building2, Tag, Flag,
  User, Calendar, TrendingUp, Plus, Edit2, Trash2,
  ChevronDown, MoreVertical, Clock, CheckCircle,
  AlertCircle, Bell, CalendarDays, Timer, Target, Zap,
  Sparkles, Rocket, Award, Crown, Flame, UserCheck, Briefcase,
  History, Star, Globe, FileText, Send, Users, CheckSquare, MessageCircle,
  ThumbsUp, ThumbsDown, Zap as ZapIcon, Save, X, ExternalLink, Link,
  BarChart3, PieChart, Activity, ListTodo, CheckCheck, Filter, Download, Share2,
  XCircle
} from 'lucide-react';

// Configuration des étiquettes d'intérêt
const INTEREST_TAGS = (t) => ({
  high: {
    label: t('lead_detail.very_interested'),
    value: 'high',
    icon: Flame,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    hoverBg: 'hover:bg-emerald-100'
  },
  medium: {
    label: t('lead_detail.moderate_interest'),
    value: 'medium',
    icon: ZapIcon,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    hoverBg: 'hover:bg-amber-100'
  },
  low: {
    label: t('lead_detail.low_interest'),
    value: 'low',
    icon: ThumbsDown,
    color: 'text-slate-500',
    bgColor: 'bg-slate-50',
    borderColor: 'border-slate-200',
    hoverBg: 'hover:bg-slate-100'
  }
});

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, formatDate } = useSettings();

  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [error, setError] = useState(null);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showPipelineHistory, setShowPipelineHistory] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showInterestSelector, setShowInterestSelector] = useState(false);
  const [updatingInterest, setUpdatingInterest] = useState(false);
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);

  // Detect scroll for header effect
  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchLead = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/leads/${id}`);
      setLead(response.data.data || response.data);
      setError(null);
    } catch (err) {
      console.error('Erreur chargement lead:', err);
      setError(t('lead_detail.not_found'));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  const fetchActivities = useCallback(async () => {
    try {
      setLoadingActivities(true);
      const response = await getLeadActivities(id);
      const activitiesData = Array.isArray(response) ? response : response.data || [];
      setActivities(activitiesData);
    } catch (err) {
      console.error(t('common.loading'), err);
      setActivities([]);
    } finally {
      setLoadingActivities(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    fetchLead();
  }, [id, fetchLead]);

  useEffect(() => {
    if (!id) return;
    fetchActivities();
  }, [id, fetchActivities]);

  const handleActivityAdded = async () => {
    setShowActivityForm(false);
    await fetchActivities();
  };

  const handleActivityUpdate = async (activityId, newStatus) => {
    try {
      await updateActivityStatus(activityId, newStatus);
      await fetchActivities();
    } catch (err) {
      console.error('Erreur mise à jour activité:', err);
      alert(t('common.error'));
    }
  };

  const handleActivityDelete = async (activityId) => {
    if (!confirm(t('activities.delete_confirm'))) return;
    try {
      await deleteActivity(activityId);
      await fetchActivities();
    } catch (err) {
      console.error(t('common.error'), err);
      alert(t('common.error'));
    }
  };

  const handleInterestChange = async (interestLevel) => {
    setUpdatingInterest(true);
    try {
      const response = await api.patch(`/leads/${id}`, {
        interest_level: interestLevel
      });
      setLead(response.data.data || response.data);
      setShowInterestSelector(false);
    } catch (err) {
      console.error(t('common.error'), err);
      alert(t('common.error'));
    } finally {
      setUpdatingInterest(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600"></div>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="text-center bg-white dark:bg-slate-800 rounded-lg shadow-sm p-8 max-w-md">
          <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">{t('lead_detail.not_found')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">{t('lead_detail.not_found_msg')}</p>
          <button
            onClick={() => navigate('/leads')}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {t('lead_detail.back_to_leads')}
          </button>
        </div>
      </div>
    );
  }

  const getAssignedUserName = (leadData) => {
    return (
      leadData?.assignedTo?.name ||
      leadData?.assigned_to?.name ||
      leadData?.assigned_to_name ||
      leadData?.responsible?.name ||
      leadData?.user?.name ||
      t('leads.not_assigned')
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
      contacted: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400',
      negotiation: 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400',
      converted: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
      lost: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400',
    };
    return colors[status] || 'bg-slate-50 text-slate-700 dark:bg-slate-500/10 dark:text-slate-400';
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      new: 'bg-blue-500',
      contacted: 'bg-cyan-500',
      negotiation: 'bg-purple-500',
      converted: 'bg-emerald-500',
      lost: 'bg-rose-500',
    };
    return colors[status] || 'bg-slate-500';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-slate-50 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400',
      medium: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
      high: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
    };
    return colors[priority] || 'bg-slate-50 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      low: t('priority.low'),
      medium: t('priority.medium'),
      high: t('priority.high'),
    };
    return labels[priority] || priority;
  };

  const getStatusLabel = (status) => {
    const labels = {
      new: t('status.new'),
      contacted: t('status.contacted'),
      negotiation: t('status.negotiation'),
      converted: t('status.converted'),
      lost: t('status.lost'),
    };
    return labels[status] || status;
  };

  const getCurrentInterestTag = () => {
    const interestLevel = lead.interest_level || lead.interestLevel || null;
    if (!interestLevel) return null;
    return INTEREST_TAGS[interestLevel] || null;
  };

  const currentInterestTag = getCurrentInterestTag();

  const getUpcomingActivities = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return activities
      .filter(activity => {
        if (!activity.due_date) return false;
        if (activity.status === 'completed') return false;
        const dueDate = new Date(activity.due_date);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate >= today;
      })
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
      .slice(0, 5);
  };

  const getUrgentActivitiesCount = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + 7);
    endOfWeek.setHours(23, 59, 59, 999);
    
    return activities.filter(activity => {
      if (!activity.due_date) return false;
      if (activity.status === 'completed') return false;
      const dueDate = new Date(activity.due_date);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today && dueDate <= endOfWeek;
    }).length;
  };

  const getDaysRemaining = (dueDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getUrgencyIcon = (daysRemaining) => {
    if (daysRemaining <= 0) return <AlertCircle className="w-3.5 h-3.5 text-red-500" />;
    if (daysRemaining === 1) return <Timer className="w-3.5 h-3.5 text-orange-500" />;
    if (daysRemaining <= 3) return <Clock className="w-3.5 h-3.5 text-amber-500" />;
    return <CalendarDays className="w-3.5 h-3.5 text-slate-400" />;
  };

  const getActivityTypeIcon = (type) => {
    const icons = {
      call: <Phone className="w-4 h-4" />,
      email: <Mail className="w-4 h-4" />,
      meeting: <Users className="w-4 h-4" />,
      task: <CheckSquare className="w-4 h-4" />,
      note: <FileText className="w-4 h-4" />,
    };
    return icons[type] || <MessageCircle className="w-4 h-4" />;
  };

  const getActivityTypeColor = (type) => {
    const colors = {
      call: 'bg-blue-50 text-blue-600',
      email: 'bg-cyan-50 text-cyan-600',
      meeting: 'bg-purple-50 text-purple-600',
      task: 'bg-amber-50 text-amber-600',
      note: 'bg-slate-50 text-slate-600',
    };
    return colors[type] || 'bg-slate-50 text-slate-600';
  };

  const upcomingActivities = getUpcomingActivities();
  const urgentCount = getUrgentActivitiesCount();

  const stats = {
    total: activities.length,
    completed: activities.filter(a => a.status === 'completed').length,
    pending: activities.filter(a => a.status === 'pending').length,
    meetings: activities.filter(a => a.type === 'meeting').length,
    completionRate: activities.length > 0 
      ? Math.round((activities.filter(a => a.status === 'completed').length / activities.length) * 100)
      : 0
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header professionnel */}
      <header className={`sticky top-0 z-30 transition-all duration-200 ${
        isHeaderScrolled ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm dark:bg-slate-800/95 dark:border-slate-700/50' : 'bg-white border-b border-slate-200 dark:bg-slate-800 dark:border-slate-700/50'
      }`}>
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/leads')}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
              <div>
                <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{lead.name}</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">{lead.company || t('lead_detail.no_company')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700">
                <Share2 className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700">
                <Edit2 className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-6 py-6">
        {/* Pipeline History */}
        <AnimatePresence>
          {showPipelineHistory && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6"
            >
              <PipelineHistory
                leadId={parseInt(id)} 
                onClose={() => setShowPipelineHistory(false)} 
                leadName={lead.name}
                createdAt={lead.created_at}
                convertedAt={lead.converted_at}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid principal */}
        {!showPipelineHistory && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Colonne gauche - Carte lead (3 colonnes) */}
            <div className="lg:col-span-3">
              <div className="sticky top-24">
                {/* Carte lead professionnelle */}
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
                  {/* En-tête avec gradient subtil */}
                  <div className="relative bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 pt-6 pb-14">
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/20">
                          <span className="text-xl font-semibold text-white">
                            {lead.name?.charAt(0).toUpperCase() || 'L'}
                          </span>
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full ring-2 ring-white ${getStatusBadgeColor(lead.status)}`} />
                      </div>
                      <div className="flex-1">
                        <h2 className="font-semibold text-white text-base">{lead.name}</h2>
                        <p className="text-white/60 text-xs mt-0.5">{lead.category?.name || t('common.none')}</p>
                      </div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-slate-100 bg-white dark:border-slate-700/50 dark:bg-slate-800/60">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(lead.status)}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${getStatusBadgeColor(lead.status)}`} />
                      {getStatusLabel(lead.status)}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${getPriorityColor(lead.priority)}`}>
                      <Flag className="w-3 h-3" />
                      {getPriorityLabel(lead.priority)}
                    </span>
                  </div>

                  {/* Niveau d'intérêt */}
                  <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">{t('lead_detail.interest_level')}</span>
                      <button
                        onClick={() => setShowInterestSelector(!showInterestSelector)}
                        className="text-xs text-indigo-600 hover:text-indigo-700 font-medium dark:text-indigo-400 dark:hover:text-indigo-300"
                      >
                        {currentInterestTag ? t('lead_detail.modify') : t('lead_detail.add')}
                      </button>
                    </div>
                    
                    {currentInterestTag && !showInterestSelector && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-50 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300">
                        <currentInterestTag.icon className="w-3.5 h-3.5" />
                        {currentInterestTag.label}
                      </div>
                    )}

                    {showInterestSelector && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 space-y-1.5"
                      >
                        {updatingInterest ? (
                          <div className="flex justify-center py-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-600 border-t-transparent" />
                          </div>
                        ) : (
                          <>
                            {Object.values(INTEREST_TAGS(t)).map((tag) => (
                              <button
                                key={tag.value}
                                onClick={() => handleInterestChange(tag.value)}
                                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-xs transition-colors ${tag.bgColor} ${tag.color} ${tag.hoverBg}`}
                              >
                                <tag.icon className="w-3.5 h-3.5" />
                                <span>{tag.label}</span>
                              </button>
                            ))}
                            <button
                              onClick={() => setShowInterestSelector(false)}
                              className="w-full text-center text-xs text-slate-400 hover:text-slate-600 py-1 dark:text-slate-500 dark:hover:text-slate-300"
                            >
                              {t('common.cancel')}
                            </button>
                          </>
                        )}
                      </motion.div>
                    )}
                  </div>

                  {/* Informations de contact */}
                  <div className="px-5 py-3 space-y-2.5 border-b border-slate-100 dark:border-slate-700/50">
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wide dark:text-slate-500">{t('lead_detail.contact')}</p>
                    {lead.contact_email && (
                      <a href={`mailto:${lead.contact_email}`} className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group dark:text-slate-300 dark:hover:text-indigo-400">
                        <Mail className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 dark:text-slate-500 dark:group-hover:text-indigo-400" />
                        <span className="truncate">{lead.contact_email}</span>
                      </a>
                    )}
                    {lead.contact_phone && (
                      <a href={`tel:${lead.contact_phone}`} className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group dark:text-slate-300 dark:hover:text-indigo-400">
                        <Phone className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 dark:text-slate-500 dark:group-hover:text-indigo-400" />
                        <span>{lead.contact_phone}</span>
                      </a>
                    )}
                    {lead.city && (
                      <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                        <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        <span>{lead.city}</span>
                      </div>
                    )}
                    {lead.website && (
                      <a href={lead.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group dark:text-slate-300 dark:hover:text-indigo-400">
                        <Globe className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 dark:text-slate-500 dark:group-hover:text-indigo-400" />
                        <span className="truncate">{lead.website.replace(/^https?:\/\//, '')}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    )}
                  </div>

                  {/* Propriétaire */}
                  <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/50">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg flex items-center justify-center">
                        <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{t('lead_detail.owner')}</p>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{getAssignedUserName(lead)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Raison de perte */}
                  {lead.status === 'lost' && lead.lost_reason && (
                    <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/50">
                      <div className="flex items-start gap-2.5">
                        <XCircle className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-slate-400 dark:text-slate-500">Raison de la perte</p>
                          <p className="text-sm text-rose-600 dark:text-rose-400">{lead.lost_reason}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Date création */}
                  <div className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{t('lead_detail.added_on')}</p>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {lead.created_at ? formatDate(lead.created_at) : t('lead_detail.unknown_date')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Colonne droite - Activités (9 colonnes) */}
            <div className="lg:col-span-9">
              
              {/* Cartes statistiques */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">{t('lead_detail.total_activities')}</span>
                    <Activity className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-2xl font-semibold text-slate-900 dark:text-white">{stats.total}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">{t('lead_detail.activities_label')}</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">{t('lead_detail.completed_activities')}</span>
                    <CheckCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <p className="text-2xl font-semibold text-emerald-600">{stats.completed}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">{stats.completionRate}% {t('lead_detail.rate_label')}</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">{t('lead_detail.pending_activities')}</span>
                    <Clock className="w-4 h-4 text-amber-500" />
                  </div>
                  <p className="text-2xl font-semibold text-amber-600">{stats.pending}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">{t('lead_detail.to_process')}</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">{t('lead_detail.meetings_activities')}</span>
                    <Users className="w-4 h-4 text-purple-500" />
                  </div>
                  <p className="text-2xl font-semibold text-purple-600">{stats.meetings}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">{t('lead_detail.scheduled')}</p>
                </div>
              </div>

              {/* Barre d'outils */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex gap-1">
                  {[
                    { key: 'all', label: t('lead_detail.all'), icon: <ListTodo className="w-4 h-4" /> },
                    { key: 'call', label: t('lead_detail.calls'), icon: <Phone className="w-4 h-4" /> },
                    { key: 'email', label: t('lead_detail.emails'), icon: <Mail className="w-4 h-4" /> },
                    { key: 'meeting', label: t('lead_detail.meetings'), icon: <Users className="w-4 h-4" /> },
                    { key: 'task', label: t('lead_detail.tasks'), icon: <CheckSquare className="w-4 h-4" /> },
                    { key: 'note', label: t('lead_detail.notes'), icon: <FileText className="w-4 h-4" /> },
                  ].map(filter => (
                    <button
                      key={filter.key}
                      onClick={() => setActiveFilter(filter.key)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                        activeFilter === filter.key
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {filter.icon}
                      {filter.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowPipelineHistory(!showPipelineHistory)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      showPipelineHistory 
                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' 
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    <History className="w-4 h-4" />
                    {t('lead_detail.history')}
                  </button>
                  
                  <button
                    onClick={() => setShowActivityForm(true)}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    {t('lead_detail.new_activity')}
                  </button>
                </div>
              </div>

              {/* Prochaines activités */}
              {upcomingActivities.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-500" />
                      {t('lead_detail.upcoming_activities')}
                    </h3>
                    {urgentCount > 0 && (
                      <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full dark:text-red-400 dark:bg-red-500/10">
                        {urgentCount} {t('lead_detail.urgent')}{urgentCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {upcomingActivities.slice(0, 3).map(activity => {
                      const daysRemaining = getDaysRemaining(activity.due_date);
                      return (
                        <motion.div
                          key={activity.id}
                          className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-sm transition-shadow dark:bg-slate-800/40 dark:border-slate-700/50"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${getActivityTypeColor(activity.type)}`}>
                                {getActivityTypeIcon(activity.type)}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">{activity.title || activity.subject}</p>
                                <p className="text-xs text-slate-500 capitalize dark:text-slate-400">{activity.type}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getUrgencyIcon(daysRemaining)}
                              <span className={`text-xs font-medium ${
                                daysRemaining <= 0 ? 'text-red-600 dark:text-red-400' :
                                daysRemaining === 1 ? 'text-orange-600 dark:text-orange-400' : 'text-slate-500 dark:text-slate-400'
                              }`}>
                                {daysRemaining <= 0 ? t('lead_detail.overdue') :
                                 daysRemaining === 1 ? t('lead_detail.tomorrow') :
                                 daysRemaining === 0 ? t('lead_detail.today') :
                                 `J+${daysRemaining}`}
                              </span>
                            </div>
                          </div>
                          {activity.due_date && (
                            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/50">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {formatDate(activity.due_date)}
                              </p>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Timeline des activités */}
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 dark:border-slate-700/50 dark:bg-slate-800/60">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="font-medium text-slate-900 dark:text-white">{t('lead_detail.activity_flow')}</h3>
                  </div>
                </div>

                <div className="p-5">
                  {loadingActivities ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600" />
                    </div>
                  ) : activities.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Calendar className="w-8 h-8 text-slate-400" />
                      </div>
                      <p className="text-slate-500 font-medium dark:text-slate-300">{t('lead_detail.no_activity')}</p>
                      <p className="text-slate-400 text-sm mt-1 dark:text-slate-500">{t('lead_detail.first_activity_hint')}</p>
                      <button
                        onClick={() => setShowActivityForm(true)}
                        className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                      >
                        {t('lead_detail.new_activity')}
                      </button>
                    </div>
                  ) : (
                    <ActivityTimeline
                      activities={activities.filter(a => activeFilter === 'all' || a.type === activeFilter)}
                      onStatusChange={handleActivityUpdate}
                      onDelete={handleActivityDelete}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showActivityForm && (
          <ActivityFormModal
            leadId={parseInt(id)}
            onClose={() => setShowActivityForm(false)}
            onSuccess={handleActivityAdded}
          />
        )}
      </AnimatePresence>
    </div>
  );
}