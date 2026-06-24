import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { getClientActivities, updateActivityStatus, deleteActivity } from '../../services/activityService';
import ActivityTimeline from '../../components/Activities/ActivityTimeline';
import ActivityFormModal from '../../components/Activities/ActivityFormModal';
import PipelineHistory from '../../components/Pipeline/PipelineHistory';
import {
  ArrowLeft, Mail, Phone, MapPin, Building2, Tag, Flag,
  User, Calendar, Plus, Edit2, Trash2,
  Clock, AlertCircle, CheckSquare, MessageCircle,
  FileText, Users, CheckCheck, Activity, ListTodo,
  StickyNote, FolderOpen, History, MoreVertical, Share2, Download,
  AlertCircle as AlertCircleIcon, Timer, CalendarDays, Bell
} from 'lucide-react';

export default function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showEditForm, setShowEditForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showPipelineHistory, setShowPipelineHistory] = useState(false);
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchClient = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/clients/${id}`);
      setClient(response.data.data || response.data);
      setError(null);
    } catch (err) {
      console.error('Erreur chargement client:', err);
      setError('Client non trouvé');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchActivities = useCallback(async () => {
    try {
      setLoadingActivities(true);
      const response = await getClientActivities(id);
      const data = Array.isArray(response) ? response : response.data || [];
      setActivities(data);
    } catch (err) {
      console.error('Erreur chargement activités:', err);
      setActivities([]);
    } finally {
      setLoadingActivities(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    fetchClient();
  }, [id, fetchClient]);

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
    }
  };

  const handleActivityDelete = async (activityId) => {
    if (!confirm('Confirmer la suppression de cette activité ?')) return;
    try {
      await deleteActivity(activityId);
      await fetchActivities();
    } catch (err) {
      console.error('Erreur suppression activité:', err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce client ?')) return;
    try {
      await api.delete(`/clients/${client.id}`);
      navigate('/clients');
    } catch (err) {
      console.error('Erreur suppression:', err);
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

  if (error || !client) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="text-center bg-white dark:bg-slate-800 rounded-lg shadow-sm p-8 max-w-md">
          <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Client non trouvé</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Le client que vous recherchez n'existe pas ou a été supprimé.</p>
          <button
            onClick={() => navigate('/clients')}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Retour aux clients
          </button>
        </div>
      </div>
    );
  }

  const getStatusLabel = (status) => {
    if (!status) return null;
    return status === 'converted' ? 'Converti' : status === 'in_progress' ? 'En progression' : status;
  };

  const getPriorityLabel = (priority) => {
    if (!priority) return null;
    return priority === 'high' ? 'Haute' : priority === 'medium' ? 'Moyenne' : priority === 'low' ? 'Basse' : priority;
  };

  const getStatusColor = (status) => {
    const colors = {
      converted: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
      in_progress: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
    };
    return colors[status] || 'bg-slate-50 text-slate-700 dark:bg-slate-500/10 dark:text-slate-400';
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      converted: 'bg-emerald-500',
      in_progress: 'bg-amber-500',
    };
    return colors[status] || 'bg-slate-500';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
      medium: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
      low: 'bg-slate-50 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400',
    };
    return colors[priority] || 'bg-slate-50 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400';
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
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getUrgencyIcon = (daysRemaining) => {
    if (daysRemaining <= 0) return <AlertCircle className="w-3.5 h-3.5 text-red-500" />;
    if (daysRemaining === 1) return <Timer className="w-3.5 h-3.5 text-orange-500" />;
    if (daysRemaining <= 3) return <Clock className="w-3.5 h-3.5 text-amber-500" />;
    return <CalendarDays className="w-3.5 h-3.5 text-slate-400" />;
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
      {/* Header */}
      <header className={`sticky top-0 z-30 transition-all duration-200 ${
        isHeaderScrolled ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm dark:bg-slate-800/95 dark:border-slate-700/50' : 'bg-white border-b border-slate-200 dark:bg-slate-800 dark:border-slate-700/50'
      }`}>
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/clients')}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
              <div>
                <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{client.name}</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">ID: #{client.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700">
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowEditForm(true)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700"
              >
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
          {showPipelineHistory && client?.lead && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6"
            >
              <PipelineHistory
                leadId={client.lead.id}
                onClose={() => setShowPipelineHistory(false)}
                leadName={client.name}
                createdAt={client.created_at}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid principal */}
        {!showPipelineHistory && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Colonne gauche - Carte client (3 colonnes) */}
            <div className="lg:col-span-3">
              <div className="sticky top-24">
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
                  {/* En-tête avec gradient */}
                  <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 px-5 pt-6 pb-14">
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/20">
                          <span className="text-xl font-semibold text-white">
                            {client.name?.charAt(0).toUpperCase() || 'C'}
                          </span>
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full ring-2 ring-white ${getStatusBadgeColor(client.status)}`} />
                      </div>
                      <div className="flex-1">
                        <h2 className="font-semibold text-white text-base">{client.name}</h2>
                        <p className="text-white/60 text-xs mt-0.5">{client.city || 'Sans ville'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="px-5 py-3 flex flex-wrap gap-2 border-b border-slate-100 bg-white dark:border-slate-700/50 dark:bg-slate-800/60">
                    {client.status && (
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(client.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusBadgeColor(client.status)}`} />
                        {getStatusLabel(client.status)}
                      </span>
                    )}
                    {client.priority && (
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${getPriorityColor(client.priority)}`}>
                        <Flag className="w-3 h-3" />
                        {getPriorityLabel(client.priority)}
                      </span>
                    )}
                  </div>

                  {/* Informations de contact */}
                  <div className="px-5 py-3 space-y-2.5 border-b border-slate-100 dark:border-slate-700/50">
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wide dark:text-slate-500">Contact</p>
                    {client.contact_name && (
                      <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                        <User className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        <span>{client.contact_name}</span>
                      </div>
                    )}
                    {client.contact_email && (
                      <a href={`mailto:${client.contact_email}`} className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group dark:text-slate-300 dark:hover:text-indigo-400">
                        <Mail className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 dark:text-slate-500 dark:group-hover:text-indigo-400" />
                        <span className="truncate">{client.contact_email}</span>
                      </a>
                    )}
                    {client.contact_phone && (
                      <a href={`tel:${client.contact_phone}`} className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-indigo-600 transition-colors group dark:text-slate-300 dark:hover:text-indigo-400">
                        <Phone className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 dark:text-slate-500 dark:group-hover:text-indigo-400" />
                        <span>{client.contact_phone}</span>
                      </a>
                    )}
                    {client.city && (
                      <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                        <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        <span>{client.city}</span>
                      </div>
                    )}
                  </div>

                  {/* Catégorie */}
                  {client.category && (
                    <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/50">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-orange-50 dark:bg-orange-500/10 rounded-lg flex items-center justify-center">
                          <FolderOpen className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 dark:text-slate-500">Catégorie</p>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{client.category.name}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Date création */}
                  <div className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Ajouté le</p>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {client.created_at ? new Date(client.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date inconnue'}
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
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">Total</span>
                    <Activity className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-2xl font-semibold text-slate-900 dark:text-white">{stats.total}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">activités</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">Complétées</span>
                    <CheckCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <p className="text-2xl font-semibold text-emerald-600">{stats.completed}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">{stats.completionRate}% taux</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">En attente</span>
                    <Clock className="w-4 h-4 text-amber-500" />
                  </div>
                  <p className="text-2xl font-semibold text-amber-600">{stats.pending}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">à traiter</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">Réunions</span>
                    <Users className="w-4 h-4 text-purple-500" />
                  </div>
                  <p className="text-2xl font-semibold text-purple-600">{stats.meetings}</p>
                  <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">planifiées</p>
                </div>
              </div>

              {/* Barre d'outils */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex gap-1">
                  {[
                    { key: 'all', label: 'Toutes', icon: <ListTodo className="w-4 h-4" /> },
                    { key: 'call', label: 'Appels', icon: <Phone className="w-4 h-4" /> },
                    { key: 'email', label: 'Emails', icon: <Mail className="w-4 h-4" /> },
                    { key: 'meeting', label: 'Réunions', icon: <Users className="w-4 h-4" /> },
                    { key: 'task', label: 'Tâches', icon: <CheckSquare className="w-4 h-4" /> },
                    { key: 'note', label: 'Notes', icon: <FileText className="w-4 h-4" /> },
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
                    Historique
                  </button>

                  <button
                    onClick={() => setShowActivityForm(true)}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Nouvelle activité
                  </button>
                </div>
              </div>

              {/* Prochaines activités */}
              {upcomingActivities.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-500" />
                      Prochaines activités
                    </h3>
                    {urgentCount > 0 && (
                      <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full dark:text-red-400 dark:bg-red-500/10">
                        {urgentCount} urgent{urgentCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {upcomingActivities.slice(0, 3).map(activity => {
                      const daysRemaining = getDaysRemaining(activity.due_date);
                      return (
                        <div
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
                                {daysRemaining <= 0 ? "En retard" :
                                 daysRemaining === 1 ? "Demain" :
                                 daysRemaining === 0 ? "Aujourd'hui" :
                                 `J+${daysRemaining}`}
                              </span>
                            </div>
                          </div>
                          {activity.due_date && (
                            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/50">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {new Date(activity.due_date).toLocaleString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          )}
                        </div>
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
                    <h3 className="font-medium text-slate-900 dark:text-white">Flux d'activités</h3>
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
                      <p className="text-slate-500 font-medium dark:text-slate-300">Aucune activité</p>
                      <p className="text-slate-400 text-sm mt-1 dark:text-slate-500">Les activités du lead associé apparaîtront ici</p>
                      <button
                        onClick={() => setShowActivityForm(true)}
                        className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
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
        {showActivityForm && client?.lead && (
          <ActivityFormModal
            leadId={client.lead.id}
            onClose={() => setShowActivityForm(false)}
            onSuccess={handleActivityAdded}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
