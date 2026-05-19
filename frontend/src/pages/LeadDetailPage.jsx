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
  ThumbsUp, ThumbsDown, Zap as ZapIcon, Save, X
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
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-xl font-bold text-gray-900">Lead non trouvé</h1>
          <button
            onClick={() => navigate('/leads')}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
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
      new: 'bg-blue-100 text-blue-800',
      contacted: 'bg-cyan-100 text-cyan-800',
      negotiation: 'bg-purple-100 text-purple-800',
      converted: 'bg-green-100 text-green-800',
      lost: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      new: 'bg-blue-500',
      contacted: 'bg-cyan-500',
      negotiation: 'bg-purple-500',
      converted: 'bg-green-500',
      lost: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-slate-100 text-slate-800',
      medium: 'bg-amber-100 text-amber-800',
      high: 'bg-red-100 text-red-800',
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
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

  // Récupérer l'étiquette d'intérêt actuelle
  const getCurrentInterestTag = () => {
    const interestLevel = lead.interest_level || lead.interestLevel || null;
    if (!interestLevel) return null;
    return INTEREST_TAGS[interestLevel] || null;
  };

  const currentInterestTag = getCurrentInterestTag();

  // Filtrer les activités à venir (deadlines)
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

  // Compter les activités urgentes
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

  // Statistiques des activités
  const stats = {
    total: activities.length,
    completed: activities.filter(a => a.status === 'completed').length,
    pending: activities.filter(a => a.status === 'pending').length,
    meetings: activities.filter(a => a.type === 'meeting').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Sticky: ybqa fixe f top mnin tscroli l'page */}
     

      {/* Main Content - yscroli normalement */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Pipeline History - Affichage inline quand activé */}
        {showPipelineHistory && (
          <div className="mb-6">
            <PipelineHistory 
              leadId={parseInt(id)} 
              onClose={() => setShowPipelineHistory(false)} 
              leadName={lead.name}
              createdAt={lead.created_at}
              convertedAt={lead.converted_at}
            />
          </div>
        )}

        {/* Grid principal - caché quand on voit l'historique */}
        {!showPipelineHistory && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Left Column - Lead Info - sticky à 1rem du top */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden sticky top-24">
                {/* En-tête avec avatar */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                        <span className="text-xl font-bold text-white">
                          {lead.name?.charAt(0).toUpperCase() || 'L'}
                        </span>
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${getStatusBadgeColor(lead.status)}`}></div>
                    </div>
                    <div className="flex-1">
                      <h2 className="font-bold text-gray-900">{lead.name}</h2>
                      <p className="text-xs text-gray-500">{lead.category?.name || 'Sans catégorie'}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{lead.company || ''}</p>
                    </div>
                  </div>
                </div>

                {/* Étiquette d'intérêt - NOUVEAU */}
                <div className="px-5 py-3 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-500">Niveau d'intérêt</span>
                    </div>
                    <button
                      onClick={() => setShowInterestSelector(!showInterestSelector)}
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      {currentInterestTag ? 'Modifier' : 'Ajouter'}
                    </button>
                  </div>
                  
                  {/* Affichage de l'étiquette actuelle */}
                  {currentInterestTag && !showInterestSelector && (
                    <div className="mt-2">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${currentInterestTag.bgColor} ${currentInterestTag.color}`}>
                        <currentInterestTag.icon className="w-3.5 h-3.5" />
                        {currentInterestTag.label}
                      </div>
                    </div>
                  )}

                  {/* Sélecteur d'étiquettes */}
                  {showInterestSelector && (
                    <div className="mt-3 space-y-2">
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
                    </div>
                  )}
                </div>

                {/* Badges statut et priorité */}
                <div className="px-5 py-3 border-b border-gray-100 flex flex-wrap gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                    {getStatusLabel(lead.status)}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(lead.priority)}`}>
                    {getPriorityLabel(lead.priority)}
                  </span>
                </div>

                {/* Contact Info */}
                <div className="p-5 space-y-3 border-b border-gray-100">
                  {lead.contact_email && (
                    <a href={`mailto:${lead.contact_email}`} className="flex items-center gap-3 text-sm text-gray-600 hover:text-indigo-600 transition-colors">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="truncate">{lead.contact_email}</span>
                    </a>
                  )}
                  {lead.contact_phone && (
                    <a href={`tel:${lead.contact_phone}`} className="flex items-center gap-3 text-sm text-gray-600 hover:text-indigo-600 transition-colors">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>{lead.contact_phone}</span>
                    </a>
                  )}
                  {lead.company && (
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span>{lead.company}</span>
                    </div>
                  )}
                  {lead.city && (
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{lead.city}</span>
                    </div>
                  )}
                  {lead.website && (
                    <a href={lead.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-gray-600 hover:text-indigo-600 transition-colors">
                      <Globe className="w-4 h-4 text-gray-400" />
                      <span className="truncate">{lead.website}</span>
                    </a>
                  )}
                </div>

                {/* Propriétaire */}
                <div className="px-5 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <UserCheck className="w-4 h-4 text-gray-500" />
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
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-400">Ajouté le</p>
                      <p className="text-sm text-gray-700">
                        {lead.created_at ? new Date(lead.created_at).toLocaleDateString('fr-FR') : 'Date inconnue'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Activities */}
            <div className="lg:col-span-3">
              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
                  <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                  <p className="text-xs text-gray-500">Activités</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                  <p className="text-xs text-gray-500">Tâches complétées</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
                  <p className="text-2xl font-bold text-purple-600">{stats.meetings}</p>
                  <p className="text-xs text-gray-500">Réunions planifiées</p>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2 mb-5">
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
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      activeFilter === filter.key
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {filter.icon}
                    {filter.label}
                  </button>

                  
                ))}

                 <button
                onClick={() => setShowPipelineHistory(!showPipelineHistory)}
                className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                  showPipelineHistory 
                    ? 'text-indigo-600 bg-indigo-50' 
                    : 'text-gray-500 hover:text-indigo-600 hover:bg-indigo-50'
                }`}
                title="Historique du pipeline"
              >
                <History className="w-5 h-5" />
                <span className="text-sm font-medium hidden sm:inline">
                  {showPipelineHistory ? 'Masquer historique' : 'Historique'}
                </span>
              </button>
              
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200">
                <MoreVertical className="w-5 h-5" />
              </button>
              </div>

              {/* Prochaines activités section */}
              {upcomingActivities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Bell className="w-4 h-4 text-amber-500" />
                    Prochaines activités
                  </h3>
                  <div className="space-y-2">
                    {upcomingActivities.slice(0, 3).map(activity => {
                      const daysRemaining = getDaysRemaining(activity.due_date);
                      return (
                        <div
                          key={activity.id}
                          className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-sm transition-shadow"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg ${getActivityTypeColor(activity.type)}`}>
                                {getActivityTypeIcon(activity.type)}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">{activity.title || activity.subject}</p>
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
                            <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(activity.due_date).toLocaleString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Timeline des activités */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800">Flux d'activités</h3>
                  <button
                    onClick={() => setShowActivityForm(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter
                  </button>
                </div>

                <div className="p-5">
                  {loadingActivities ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                  ) : activities.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Calendar className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">Aucune activité</p>
                      <p className="text-gray-400 text-sm mt-1">Créez votre première activité</p>
                    </div>
                  ) : (
                    <ActivityTimeline
                      activities={activities}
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
      {showActivityForm && (
        <ActivityFormModal
          leadId={parseInt(id)}
          onClose={() => setShowActivityForm(false)}
          onSuccess={handleActivityAdded}
        />
      )}
    </div>
  );
}

// Composant helper
const ActivityIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);