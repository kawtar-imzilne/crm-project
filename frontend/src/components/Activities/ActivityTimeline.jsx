import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Phone, Mail, Users, CheckSquare, FileText, Calendar as CalendarIcon,
  Clock, CheckCircle, AlertCircle, Calendar, Trash2, User,
  Flag, MessageCircle, Video, Coffee, Briefcase, Star,
  Send, Archive, Edit2, MoreVertical, Bell, Target, Zap,
  ThumbsUp, ThumbsDown, Eye, BookOpen, Mic, Headphones,
  Laptop, Smartphone, Camera, Music, Gift, Heart, Award,
  Globe, Link, Paperclip, AtSign, Hash, MapPin, DollarSign,
  CreditCard, ShoppingBag, Truck, Package, Box, Home,
  HeartHandshake, Handshake, FileCheck, FileSpreadsheet, FileCode,
  Download, Upload, RefreshCw, Settings, Shield, Lock, Unlock,
  UserCog, UserPlus, UserCheck as UserCheckIcon, UsersRound,
  Building2, BriefcaseBusiness, CalendarDays, Timer, Loader2
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

// Configuration des types d'activités avec icônes réalistes
const getTypeConfig = (type) => {
  const configs = {
    call: {
      icon: Phone,
      iconBg: 'linear-gradient(135deg, #3b82f6, #2563eb)',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      label: 'Appel téléphonique',
      dotColor: 'bg-blue-500',
      shadowColor: 'shadow-blue-100',
      ringColor: 'ring-blue-400/20'
    },
    email: {
      icon: Mail,
      iconBg: 'linear-gradient(135deg, #06b6d4, #0891b2)',
      bgColor: 'bg-cyan-50',
      borderColor: 'border-cyan-200',
      textColor: 'text-cyan-700',
      label: 'Email envoyé',
      dotColor: 'bg-cyan-500',
      shadowColor: 'shadow-cyan-100',
      ringColor: 'ring-cyan-400/20'
    },
    meeting: {
      icon: Users,
      iconBg: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      textColor: 'text-purple-700',
      label: 'Réunion',
      dotColor: 'bg-purple-500',
      shadowColor: 'shadow-purple-100',
      ringColor: 'ring-purple-400/20'
    },
    videocall: {
      icon: Video,
      iconBg: 'linear-gradient(135deg, #ec4899, #db2777)',
      bgColor: 'bg-pink-50',
      borderColor: 'border-pink-200',
      textColor: 'text-pink-700',
      label: 'Visio-conférence',
      dotColor: 'bg-pink-500',
      shadowColor: 'shadow-pink-100',
      ringColor: 'ring-pink-400/20'
    },
    task: {
      icon: CheckSquare,
      iconBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-700',
      label: 'Tâche à faire',
      dotColor: 'bg-amber-500',
      shadowColor: 'shadow-amber-100',
      ringColor: 'ring-amber-400/20'
    },
    note: {
      icon: FileText,
      iconBg: 'linear-gradient(135deg, #64748b, #475569)',
      bgColor: 'bg-slate-50',
      borderColor: 'border-slate-200',
      textColor: 'text-slate-700',
      label: 'Note interne',
      dotColor: 'bg-slate-500',
      shadowColor: 'shadow-slate-100',
      ringColor: 'ring-slate-400/20'
    },
    demo: {
      icon: Laptop,
      iconBg: 'linear-gradient(135deg, #10b981, #059669)',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      textColor: 'text-emerald-700',
      label: 'Démonstration',
      dotColor: 'bg-emerald-500',
      shadowColor: 'shadow-emerald-100',
      ringColor: 'ring-emerald-400/20'
    },
    proposal: {
      icon: FileCheck,
      iconBg: 'linear-gradient(135deg, #6366f1, #4f46e5)',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-200',
      textColor: 'text-indigo-700',
      label: 'Proposition commerciale',
      dotColor: 'bg-indigo-500',
      shadowColor: 'shadow-indigo-100',
      ringColor: 'ring-indigo-400/20'
    },
    signature: {
      icon: FileSpreadsheet,
      iconBg: 'linear-gradient(135deg, #14b8a6, #0d9488)',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200',
      textColor: 'text-teal-700',
      label: 'Signature contrat',
      dotColor: 'bg-teal-500',
      shadowColor: 'shadow-teal-100',
      ringColor: 'ring-teal-400/20'
    },
    followup: {
      icon: Bell,
      iconBg: 'linear-gradient(135deg, #ef4444, #dc2626)',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-700',
      label: 'Relance',
      dotColor: 'bg-red-500',
      shadowColor: 'shadow-red-100',
      ringColor: 'ring-red-400/20'
    }
  };
  return configs[type] || configs.note;
};

// Configuration des statuts
const getStatusConfig = (status) => {
  const configs = {
    pending: {
      label: 'En attente',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200',
      icon: Clock,
      dotColor: 'bg-amber-500',
      gradient: 'from-amber-50 to-amber-100/30'
    },
    completed: {
      label: 'Terminé',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200',
      icon: CheckCircle,
      dotColor: 'bg-emerald-500',
      gradient: 'from-emerald-50 to-emerald-100/30'
    },
    cancelled: {
      label: 'Annulé',
      bgColor: 'bg-slate-50',
      textColor: 'text-slate-600',
      borderColor: 'border-slate-200',
      icon: AlertCircle,
      dotColor: 'bg-slate-400',
      gradient: 'from-slate-50 to-slate-100/30'
    },
    in_progress: {
      label: 'En cours',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      icon: RefreshCw,
      dotColor: 'bg-blue-500',
      gradient: 'from-blue-50 to-blue-100/30'
    }
  };
  return configs[status] || configs.pending;
};

// Configuration des priorités
const getPriorityConfig = (priority) => {
  const configs = {
    low: { 
      label: 'Priorité basse', 
      color: 'text-emerald-700', 
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      icon: ThumbsDown
    },
    medium: { 
      label: 'Priorité moyenne', 
      color: 'text-amber-700', 
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      icon: Flag
    },
    high: { 
      label: 'Priorité haute', 
      color: 'text-red-700', 
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      icon: Zap
    },
    urgent: { 
      label: 'URGENT', 
      color: 'text-rose-700', 
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-200',
      icon: AlertCircle
    }
  };
  return configs[priority] || configs.medium;
};

// Formatage relatif des dates
const getRelativeDate = (date) => {
  const now = new Date();
  const diffDays = Math.floor((now - new Date(date)) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays === -1) return "Demain";
  if (diffDays < 0 && diffDays > -7) return `Dans ${Math.abs(diffDays)} jours`;
  if (diffDays > 0 && diffDays < 7) return `Il y a ${diffDays} jours`;
  return format(new Date(date), 'dd MMM yyyy', { locale: fr });
};

export default function ActivityTimeline({ activities = [], onStatusChange, onDelete }) {
  const { t } = useSettings();
  const sortedActivities = [...activities].sort((a, b) => {
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const handleStatusToggle = (activity) => {
    const newStatus = activity.status === 'completed' ? 'pending' : 'completed';
    onStatusChange(activity.id, newStatus);
  };

  // Fonction pour obtenir le nom de l'utilisateur assigné
  const getAssignedToName = (activity) => {
    // Priorité aux relations chargées
    if (activity.assigned_to?.name) return activity.assigned_to.name;
    if (activity.assignedTo?.name) return activity.assignedTo.name;
    if (activity.assigned_user?.name) return activity.assigned_user.name;
    if (activity.assignee?.name) return activity.assignee.name;
    if (activity.assigned_to_name) return activity.assigned_to_name;
    if (activity.assignedToName) return activity.assignedToName;
    if (activity.assigned_to && activity.assigned_to.nom) return `${activity.assigned_to.prenom || ''} ${activity.assigned_to.nom}`.trim();
    if (activity.assignedTo && activity.assignedTo.nom) return `${activity.assignedTo.prenom || ''} ${activity.assignedTo.nom}`.trim();
    // Si l'ID est présent mais pas le nom, on affiche "Utilisateur #id"
    if (activity.assigned_to && !activity.assigned_to?.name) return `${t('activities.user_prefix')}#${activity.assigned_to}`;
    if (activity.assignedTo && !activity.assignedTo?.name) return `${t('activities.user_prefix')}#${activity.assignedTo}`;
    return null;
  };

  // Fonction pour obtenir le nom du créateur - CORRIGÉE
  const getCreatedByName = (activity) => {
    // Priorité aux relations chargées
    if (activity.user?.name) return activity.user.name;
    if (activity.user_name) return activity.user_name;
    if (activity.userName) return activity.userName;
    if (activity.user?.nom) return `${activity.user.prenom || ''} ${activity.user.nom}`.trim();
    if (activity.created_by?.name) return activity.created_by.name;
    if (activity.created_by_name) return activity.created_by_name;
    if (activity.creator?.name) return activity.creator.name;
    if (activity.author?.name) return activity.author.name;
    // Fallback avec l'ID
    if (activity.user_id) return `${t('activities.user_prefix')}#${activity.user_id}`;
    if (activity.created_by) return `${t('activities.user_prefix')}#${activity.created_by}`;
    return null;
  };

  return (
    <div className="relative">
      {/* Timeline container */}
      <div className="space-y-5">
        {sortedActivities.map((activity, index) => {
          const typeConfig = getTypeConfig(activity.type);
          const statusConfig = getStatusConfig(activity.status);
          const priorityConfig = getPriorityConfig(activity.priority);
          const TypeIcon = typeConfig.icon;
          const StatusIcon = statusConfig.icon;
          const PriorityIcon = priorityConfig.icon;
          
          const isLast = index === sortedActivities.length - 1;
          const assignedToName = getAssignedToName(activity);
          const createdByName = getCreatedByName(activity);
          // Ne pas afficher le créateur si c'est la même personne que l'assigné
          const showCreator = createdByName && createdByName !== assignedToName;

          return (
            <div key={activity.id} className="relative">
              {/* Timeline connector line */}
              {!isLast && (
                <div className="absolute left-[21px] top-10 bottom-0 w-px bg-gradient-to-b from-slate-200 via-slate-200 to-transparent" />
              )}

              <div className="flex gap-3">
                {/* Timeline icon */}
                <div className="relative flex-shrink-0">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${typeConfig.bgColor} border ${typeConfig.borderColor} flex items-center justify-center shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md cursor-pointer group`}>
                    <TypeIcon className={`w-4 h-4 ${typeConfig.textColor} transition-transform duration-300 group-hover:scale-110`} />
                  </div>
                  {/* Status indicator dot */}
                  <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${statusConfig.dotColor} ring-2 ring-white shadow-sm`} />
                </div>

                {/* Content card */}
                <div className="flex-1 pb-2">
                  <div className={`bg-gradient-to-br ${statusConfig.gradient} rounded-lg border ${typeConfig.borderColor} shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden`}>
                    
                    {/* Card header */}
                    <div className="px-4 pt-3 pb-2 border-b border-slate-100">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1.5">
                            <h3 className="font-semibold text-slate-900 text-sm">
                              {activity.subject || activity.title || typeConfig.label}
                            </h3>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${typeConfig.bgColor} ${typeConfig.textColor} border ${typeConfig.borderColor}`}>
                              <TypeIcon className="w-2.5 h-2.5" />
                              {t('activities.' + activity.type)}
                            </span>
                            {activity.status === 'completed' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                                <CheckCircle className="w-2.5 h-2.5" />
                                {t('status.completed')}
                              </span>
                            )}
                          </div>
                          
                          {/* Badges row - avec les noms des utilisateurs */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.textColor} border ${statusConfig.borderColor}`}>
                              <StatusIcon className="w-2.5 h-2.5" />
                              {t('status.' + activity.status)}
                            </span>
                            
                            {activity.priority && (
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${priorityConfig.bgColor} ${priorityConfig.color} border ${priorityConfig.borderColor}`}>
                                <PriorityIcon className="w-2.5 h-2.5" />
                                {t('priority.' + activity.priority)}
                              </span>
                            )}
                            
                            {activity.due_date && (
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                                new Date(activity.due_date) < new Date() && activity.status !== 'completed'
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}>
                                <Calendar className="w-2.5 h-2.5" />
                                {t('activities.due_date_short')}: {format(new Date(activity.due_date), 'dd MMM yyyy', { locale: fr })}
                              </span>
                            )}
                            
                            {/* Badge utilisateur assigné */}
                            {assignedToName && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                                <UserCheckIcon className="w-2.5 h-2.5" />
                                {t('activities.assigned_label')}: {assignedToName}
                              </span>
                            )}

                            {/* Badge créateur */}
                            {showCreator && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                <UserPlus className="w-2.5 h-2.5" />
                                {t('activities.created_by_label')}: {createdByName}
                              </span>
                            )}
                            
                            {activity.reminder && activity.reminder !== 'none' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100">
                                <Bell className="w-2.5 h-2.5" />
                                {activity.reminder === '30_minutes' ? t('activities.reminder_30min') : 
                                 activity.reminder === '1_hour' ? t('activities.reminder_1hour') : 
                                 activity.reminder === '1_day' ? t('activities.reminder_1day') : activity.reminder}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-0.5 flex-shrink-0">
                          {(activity.type === 'task' || activity.type === 'call' || activity.type === 'meeting') && (
                            <button
                              onClick={() => handleStatusToggle(activity)}
                              title={activity.status === 'completed' ? t('activities.mark_pending') : t('activities.mark_completed')}
                              className={`p-1.5 rounded-md transition-all duration-200 ${
                                activity.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onDelete(activity.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                            title={t('activities.delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    {activity.description && (
                      <div className="px-4 py-2 bg-white/50">
                        <p className="text-slate-600 text-xs leading-relaxed">
                          {activity.description}
                        </p>
                      </div>
                    )}

                    {/* Footer with metadata */}
                    <div className="px-4 py-2 bg-white/30 border-t border-slate-100">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          {activity.due_date && (
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="w-3 h-3" />
                              <span className="text-xs">
                                {getRelativeDate(activity.due_date)}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span className="text-xs">
                              {t('activities.created_at')}: {format(new Date(activity.created_at), 'dd MMM yyyy à HH:mm', { locale: fr })}
                            </span>
                          </div>
                        </div>
                        
                        {/* Additional actions */}
                        <div className="flex items-center gap-0.5">
                          <button className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                            <Paperclip className="w-3 h-3" />
                          </button>
                          <button className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                            <MoreVertical className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {sortedActivities.length === 0 && (
        <div className="text-center py-10">
          <div className="w-16 h-16 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <MessageCircle className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-500 font-medium text-sm">{t('activities.no_activities')}</p>
          <p className="text-slate-400 text-xs mt-1">{t('activities.create_first')}</p>
        </div>
      )}
    </div>
  );
}