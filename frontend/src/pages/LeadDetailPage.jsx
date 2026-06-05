import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
  ThumbsUp, ThumbsDown, Zap as ZapIcon, Save, X, ExternalLink, Link
} from 'lucide-react';

// Configuration des étiquettes d'intérêt
const INTEREST_TAGS = {
  high: {
    label: 'Intéressé',
    value: 'high',
    icon: Flame,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    hoverBg: 'hover:bg-orange-100'
  },
  medium: {
    label: 'Moyennement intéressé',
    value: 'medium',
    icon: ZapIcon,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    hoverBg: 'hover:bg-amber-100'
  },
  low: {
    label: 'Pas intéressé',
    value: 'low',
    icon: ThumbsDown,
    color: 'text-gray-500',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    hoverBg: 'hover:bg-gray-100'
  }
};

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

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

  const fetchLead = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/leads/${id}`);
      setLead(response.data.data || response.data);
      setError(null);
    } catch (err) {
      console.error('Erreur chargement lead:', err);
      setError('Lead non trouvé');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchActivities = useCallback(async () => {
    try {
      setLoadingActivities(true);
      const response = await getLeadActivities(id);
      const activitiesData = Array.isArray(response) ? response : response.data || [];
      setActivities(activitiesData);
    } catch (err) {
      console.error('Erreur chargement activités:', err);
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
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleActivityDelete = async (activityId) => {
    if (!confirm('Confirmer la suppression de cette activité ?')) return;
    try {
      await deleteActivity(activityId);
      await fetchActivities();
    } catch (err) {
      console.error('Erreur suppression activité:', err);
      alert('Erreur lors de la suppression');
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
      console.error('Erreur mise à jour intérêt:', err);
      alert('Erreur lors de la mise à jour');
    } finally {
      setUpdatingInterest(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 rounded-full bg-indigo-100 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
        <div className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Lead non trouvé</h1>
          <p className="text-gray-500 mb-6">Le lead que vous recherchez n'existe pas ou a été supprimé.</p>
          <button
            onClick={() => navigate('/leads')}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md shadow-indigo-500/25"
          >
            Retour aux leads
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
      'Non assigné'
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
      contacted: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200',
      negotiation: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200',
      converted: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
      lost: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    };
    return colors[status] || 'bg-gray-50 text-gray-700 ring-1 ring-gray-200';
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      new: 'bg-blue-500',
      contacted: 'bg-cyan-500',
      negotiation: 'bg-purple-500',
      converted: 'bg-emerald-500',
      lost: 'bg-rose-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200',
      medium: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
      high: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    };
    return colors[priority] || 'bg-gray-50 text-gray-700 ring-1 ring-gray-200';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
    };
    return labels[priority] || priority;
  };

  const getStatusLabel = (status) => {
    const labels = {
      new: 'Nouveau',
      contacted: 'Contacté',
      negotiation: 'Négociation',
      converted: 'Converti',
      lost: 'Perdu',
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
    if (daysRemaining <= 1) return <AlertCircle className="w-4 h-4 text-red-500" />;
    if (daysRemaining <= 3) return <Timer className="w-4 h-4 text-orange-500" />;
    if (daysRemaining <= 7) return <Clock className="w-4 h-4 text-yellow-500" />;
    return <CalendarDays className="w-4 h-4 text-green-500" />;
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
      call: 'bg-blue-100 text-blue-600',
      email: 'bg-cyan-100 text-cyan-600',
      meeting: 'bg-purple-100 text-purple-600',
      task: 'bg-amber-100 text-amber-600',
      note: 'bg-gray-100 text-gray-600',
    };
    return colors[type] || 'bg-gray-100 text-gray-600';
  };

  const upcomingActivities = getUpcomingActivities();
  const urgentCount = getUrgentActivitiesCount();

  const stats = {
    total: activities.length,
    completed: activities.filter(a => a.status === 'completed').length,
    pending: activities.filter(a => a.status === 'pending').length,
    meetings: activities.filter(a => a.type === 'meeting').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      {/* Header avec navigation */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/leads')}
                className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-all duration-200"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{lead.name}</h1>
                <p className="text-sm text-gray-500">Détails du lead</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200">
                <Edit2 className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Pipeline History */}
        <AnimatePresence>
          {showPipelineHistory && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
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
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Left Column - Lead Info */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
                {/* En-tête avec avatar */}
                <div className="relative bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 pt-6 pb-12">
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="relative flex items-start gap-3">
                    <div className="relative">
                      <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg border border-white/30">
                        <span className="text-2xl font-bold text-white">
                          {lead.name?.charAt(0).toUpperCase() || 'L'}
                        </span>
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${getStatusBadgeColor(lead.status)}`}></div>
                    </div>
                    <div className="flex-1 text-white">
                      <h2 className="font-bold text-lg">{lead.name}</h2>
                      <p className="text-white/70 text-xs mt-0.5">{lead.category?.name || 'Sans catégorie'}</p>
                      {lead.company && (
                        <p className="text-white/60 text-xs mt-1 flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {lead.company}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Badges statut et priorité */}
                <div className="px-5 pt-4 pb-3 flex flex-wrap gap-2 border-b border-gray-100">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${getStatusColor(lead.status)}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${getStatusBadgeColor(lead.status)}`}></span>
                    {getStatusLabel(lead.status)}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${getPriorityColor(lead.priority)}`}>
                    <Flag className="w-3 h-3" />
                    {getPriorityLabel(lead.priority)}
                  </span>
                </div>

                {/* Niveau d'intérêt */}
                <div className="px-5 py-3 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500">Niveau d'intérêt</span>
                    </div>
                    <button
                      onClick={() => setShowInterestSelector(!showInterestSelector)}
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      {currentInterestTag ? 'Modifier' : 'Ajouter'}
                    </button>
                  </div>
                  
                  {currentInterestTag && !showInterestSelector && (
                    <div className="mt-2">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${currentInterestTag.bgColor} ${currentInterestTag.color}`}>
                        <currentInterestTag.icon className="w-3.5 h-3.5" />
                        {currentInterestTag.label}
                      </div>
                    </div>
                  )}

                  {showInterestSelector && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 space-y-2"
                    >
                      {updatingInterest ? (
                        <div className="flex justify-center py-2">
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent"></div>
                        </div>
                      ) : (
                        <>
                          {Object.values(INTEREST_TAGS).map((tag) => (
                            <button
                              key={tag.value}
                              onClick={() => handleInterestChange(tag.value)}
                              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${tag.bgColor} ${tag.color} ${tag.hoverBg} border ${tag.borderColor}`}
                            >
                              <tag.icon className="w-4 h-4" />
                              <span className="font-medium">{tag.label}</span>
                            </button>
                          ))}
                          <button
                            onClick={() => setShowInterestSelector(false)}
                            className="w-full flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-gray-100 transition-colors"
                          >
                            <X className="w-3 h-3" />
                            Annuler
                          </button>
                        </>
                      )}
                    </motion.div>
                  )}
                </div>

                {/* Contact Info */}
                <div className="p-5 space-y-3 border-b border-gray-100">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Contact</p>
                  {lead.contact_email && (
                    <a href={`mailto:${lead.contact_email}`} className="flex items-center gap-3 text-sm text-gray-600 hover:text-indigo-600 transition-colors group">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                        <Mail className="w-3.5 h-3.5 text-gray-500 group-hover:text-indigo-600" />
                      </div>
                      <span className="truncate">{lead.contact_email}</span>
                    </a>
                  )}
                  {lead.contact_phone && (
                    <a href={`tel:${lead.contact_phone}`} className="flex items-center gap-3 text-sm text-gray-600 hover:text-indigo-600 transition-colors group">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                        <Phone className="w-3.5 h-3.5 text-gray-500 group-hover:text-indigo-600" />
                      </div>
                      <span>{lead.contact_phone}</span>
                    </a>
                  )}
                  {lead.city && (
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center">
                        <MapPin className="w-3.5 h-3.5 text-gray-500" />
                      </div>
                      <span>{lead.city}</span>
                    </div>
                  )}
                  {lead.website && (
                    <a href={lead.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-gray-600 hover:text-indigo-600 transition-colors group">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                        <Globe className="w-3.5 h-3.5 text-gray-500 group-hover:text-indigo-600" />
                      </div>
                      <span className="truncate">{lead.website}</span>
                      <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  )}
                </div>

                {/* Propriétaire */}
                <div className="px-5 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-xl flex items-center justify-center">
                      <UserCheck className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Propriétaire</p>
                      <p className="text-sm font-medium text-gray-800">{getAssignedUserName(lead)}</p>
                    </div>
                  </div>
                </div>

                {/* Date création */}
                <div className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Ajouté le</p>
                      <p className="text-sm font-medium text-gray-700">
                        {lead.created_at ? new Date(lead.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Date inconnue'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Activities */}
            <div className="lg:col-span-3">
              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center hover:shadow-md transition-all duration-200">
                  <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                  <p className="text-xs text-gray-500">Activités</p>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center hover:shadow-md transition-all duration-200">
                  <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
                  <p className="text-xs text-gray-500">Complétées</p>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center hover:shadow-md transition-all duration-200">
                  <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
                  <p className="text-xs text-gray-500">En attente</p>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center hover:shadow-md transition-all duration-200">
                  <p className="text-2xl font-bold text-purple-600">{stats.meetings}</p>
                  <p className="text-xs text-gray-500">Réunions</p>
                </motion.div>
              </div>

              {/* Filters & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'all', label: 'Toutes', icon: <ActivityIcon className="w-3.5 h-3.5" /> },
                    { key: 'call', label: 'Appels', icon: <Phone className="w-3.5 h-3.5" /> },
                    { key: 'email', label: 'Emails', icon: <Mail className="w-3.5 h-3.5" /> },
                    { key: 'meeting', label: 'Réunions', icon: <Users className="w-3.5 h-3.5" /> },
                    { key: 'task', label: 'Tâches', icon: <CheckSquare className="w-3.5 h-3.5" /> },
                    { key: 'note', label: 'Notes', icon: <FileText className="w-3.5 h-3.5" /> },
                  ].map(filter => (
                    <button
                      key={filter.key}
                      onClick={() => setActiveFilter(filter.key)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                        activeFilter === filter.key
                          ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-500/25'
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                      showPipelineHistory 
                        ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' 
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    Historique
                  </button>
                  
                  <button
                    onClick={() => setShowActivityForm(true)}
                    className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg text-xs font-medium shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-200 flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Activité
                  </button>
                </div>
              </div>

              {/* Prochaines activités */}
              {upcomingActivities.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <div className="w-5 h-5 rounded-lg bg-amber-100 flex items-center justify-center">
                        <Bell className="w-3 h-3 text-amber-600" />
                      </div>
                      Prochaines activités
                    </h3>
                    {urgentCount > 0 && (
                      <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                        {urgentCount} urgent{urgentCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {upcomingActivities.slice(0, 3).map(activity => {
                      const daysRemaining = getDaysRemaining(activity.due_date);
                      return (
                        <motion.div
                          key={activity.id}
                          whileHover={{ x: 4 }}
                          className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-xl ${getActivityTypeColor(activity.type)}`}>
                                {getActivityTypeIcon(activity.type)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800">{activity.title || activity.subject}</p>
                                <p className="text-xs text-gray-400 capitalize">{activity.type}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getUrgencyIcon(daysRemaining)}
                              <span className={`text-xs font-medium ${
                                daysRemaining <= 1 ? 'text-red-600' :
                                daysRemaining <= 3 ? 'text-orange-600' : 'text-gray-500'
                              }`}>
                                {daysRemaining === 0 ? "Aujourd'hui" :
                                 daysRemaining === 1 ? "Demain" :
                                 `${daysRemaining} jours`}
                              </span>
                            </div>
                          </div>
                          {activity.due_date && (
                            <div className="flex items-center gap-1 mt-2 pt-2 border-t border-gray-50">
                              <Calendar className="w-3 h-3 text-gray-400" />
                              <p className="text-xs text-gray-400">
                                {new Date(activity.due_date).toLocaleString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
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
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <MessageCircle className="w-3 h-3 text-indigo-600" />
                    </div>
                    Flux d'activités
                  </h3>
                </div>

                <div className="p-5">
                  {loadingActivities ? (
                    <div className="flex justify-center py-12">
                      <div className="relative">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                      </div>
                    </div>
                  ) : activities.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Calendar className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">Aucune activité</p>
                      <p className="text-gray-400 text-sm mt-1">Créez votre première activité pour commencer</p>
                      <button
                        onClick={() => setShowActivityForm(true)}
                        className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-500/25"
                      >
                        + Nouvelle activité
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

// Composant helper
const ActivityIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);