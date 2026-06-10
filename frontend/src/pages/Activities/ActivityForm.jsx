import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { createActivity } from '../../services/activityService';
import {
  X, Phone, Mail, Users, CheckSquare, FileText, Calendar,
  Clock, Flag, User, Bell, AlertCircle, CheckCircle,
  Send, Paperclip, Tag, Target, Zap, ThumbsUp, ThumbsDown,
  Video, Laptop, FileCheck, MessageCircle, CalendarDays,
  Timer, Save, ArrowRight, Sparkles, Package,
  // Icônes réalistes supplémentaires
  PhoneCall, PhoneIncoming, PhoneOutgoing, PhoneOff,
  AtSign, Inbox, SendHorizontal, MessageSquare, Reply,
  CalendarPlus, AlarmClock, AlarmClockPlus, Hourglass,
  BriefcaseBusiness, Building2, MapPinHouse, Globe,
  Headphones, Mic, Camera, Presentation, ScreenShare,
  NotebookPen, StickyNote, PencilLine, Highlighter,
  ListChecks, ListTodo, ClipboardCheck, ClipboardList,
  UserCircle2, UsersRound, UserCheck, UserPlus,
  BellRing, BellDot, BellMinus, BellOff,
  AlertTriangle, OctagonAlert, CircleAlert,
  Loader2, ChevronDown, Star, Trophy, Medal
} from 'lucide-react';

// Configuration des types d'activités avec icônes réalistes
const ACTIVITY_TYPES = {
  call: {
    labelKey: 'activities.call',
    icon: PhoneCall,
    iconSet: {
      incoming: PhoneIncoming,
      outgoing: PhoneOutgoing,
      missed: PhoneOff
    },
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    gradient: 'from-blue-500 to-blue-600',
    placeholder: 'Ex: Appel de suivi client...',
    description: 'Appel commercial ou de suivi'
  },
  email: {
    labelKey: 'activities.email',
    icon: SendHorizontal,
    iconSet: {
      draft: NotebookPen,
      sent: SendHorizontal,
      received: Inbox,
      replied: Reply
    },
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50',
    borderColor: 'border-cyan-200',
    gradient: 'from-cyan-500 to-cyan-600',
    placeholder: 'Ex: Envoi devis, relance commerciale...',
    description: 'Email professionnel'
  },
  meeting: {
    labelKey: 'activities.meeting',
    icon: UsersRound,
    iconSet: {
      physical: Building2,
      virtual: Presentation,
      hybrid: ScreenShare
    },
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    gradient: 'from-purple-500 to-purple-600',
    placeholder: 'Ex: Réunion commerciale, démo produit...',
    description: 'Réunion physique ou visioconférence'
  },
  videocall: {
    labelKey: 'activities.videocall',
    icon: Video,
    iconSet: {
      zoom: Video,
      teams: UsersRound,
      meet: Camera,
      webex: Globe
    },
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200',
    gradient: 'from-pink-500 to-pink-600',
    placeholder: 'Ex: Zoom, Teams, Google Meet...',
    description: 'Appel vidéo en ligne'
  },
  task: {
    labelKey: 'activities.task',
    icon: ClipboardCheck,
    iconSet: {
      todo: ListChecks,
      inProgress: Hourglass,
      done: ClipboardCheck
    },
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    gradient: 'from-amber-500 to-amber-600',
    placeholder: 'Ex: Finaliser devis, relancer client...',
    description: 'Action à réaliser'
  },
  note: {
    labelKey: 'activities.note',
    icon: StickyNote,
    iconSet: {
      quick: PencilLine,
      detailed: NotebookPen,
      important: Highlighter
    },
    color: 'text-slate-600',
    bgColor: 'bg-slate-50',
    borderColor: 'border-slate-200',
    gradient: 'from-slate-500 to-slate-600',
    placeholder: 'Ex: Informations importantes, rappel...',
    description: 'Prise de note rapide'
  },
  proposal: {
    labelKey: 'activities.proposal',
    icon: FileCheck,
    iconSet: {
      draft: FileText,
      sent: Send,
      signed: CheckCircle,
      rejected: X
    },
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    gradient: 'from-indigo-500 to-indigo-600',
    placeholder: 'Ex: Envoi proposition commerciale...',
    description: 'Proposition commerciale'
  },
  demo: {
    labelKey: 'activities.demo',
    icon: Presentation,
    iconSet: {
      product: Package,
      software: Laptop,
      slides: Presentation
    },
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    gradient: 'from-emerald-500 to-emerald-600',
    placeholder: 'Ex: Démo produit, présentation...',
    description: 'Démonstration produit'
  }
};

// Configuration des priorités avec icônes réalistes
const PRIORITIES = [
  { value: 'low', labelKey: 'priority.low', icon: ThumbsDown, color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200', emoji: '😌' },
  { value: 'medium', labelKey: 'priority.medium', icon: Flag, color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', emoji: '🤔' },
  { value: 'high', labelKey: 'priority.high', icon: Zap, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', emoji: '⚡' },
  { value: 'urgent', labelKey: 'priority.urgent', icon: AlertTriangle, color: 'text-rose-600', bgColor: 'bg-rose-50', borderColor: 'border-rose-200', emoji: '🚨' }
];

// Configuration des statuts généraux avec icônes réalistes
const STATUSES = [
  { value: 'pending', labelKey: 'status.pending', icon: AlarmClock, color: 'text-amber-600', bgColor: 'bg-amber-50', emoji: '⏳' },
  { value: 'in_progress', labelKey: 'status.in_progress', icon: Timer, color: 'text-blue-600', bgColor: 'bg-blue-50', emoji: '🔄' },
  { value: 'completed', labelKey: 'status.completed', icon: CheckCircle, color: 'text-emerald-600', bgColor: 'bg-emerald-50', emoji: '✅' },
  { value: 'cancelled', labelKey: 'status.cancelled', icon: X, color: 'text-slate-400', bgColor: 'bg-slate-50', emoji: '❌' }
];

// Configuration des rappels avec icônes réalistes
const REMINDERS = [
  { value: 'none', labelKey: 'activities.reminder.none', icon: BellOff, time: '', emoji: '🔕' },
  { value: '15_minutes', labelKey: 'activities.reminder.15min', icon: AlarmClockPlus, time: '15 min', emoji: '⏰' },
  { value: '30_minutes', labelKey: 'activities.reminder.30min', icon: AlarmClock, time: '30 min', emoji: '⏲️' },
  { value: '1_hour', labelKey: 'activities.reminder.1hour', icon: Clock, time: '1 heure', emoji: '🕐' },
  { value: '1_day', labelKey: 'activities.reminder.1day', icon: CalendarDays, time: '1 jour', emoji: '📅' }
];

const ActivityForm = ({ onClose, onSuccess, leadId = null }) => {
  const { t } = useSettings();
  const [formData, setFormData] = useState({
    type: 'call',
    subject: '',
    description: '',
    due_date: '',
    priority: 'medium',
    assigned_to: '',
    status: 'pending',
    reminder: '30_minutes',
    lead_id: leadId,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const response = await api.get('/users');
        const userData = response.data.data || response.data || [];
        setUsers(Array.isArray(userData) ? userData : []);
      } catch (err) {
        console.error('Erreur chargement des utilisateurs :', err);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject && formData.type !== 'note') {
      setError(t('activities.subject_required'));
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      await createActivity(formData);
      onSuccess();
    } catch (err) {
      console.error('Error creating activity:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.errors) {
        const firstError = Object.values(err.response.data.errors)[0];
        setError(firstError?.[0] || t('activities.validation_error'));
      } else {
        setError(t('activities.create_error'));
      }
    } finally {
      setLoading(false);
    }
  };

  const currentTypeConfig = ACTIVITY_TYPES[formData.type];
  const TypeIcon = currentTypeConfig?.icon || FileText;
  const currentPriority = PRIORITIES.find(p => p.value === formData.priority) || PRIORITIES[1];
  const PriorityIcon = currentPriority.icon;
  const currentStatus = STATUSES.find(s => s.value === formData.status) || STATUSES[0];
  const StatusIcon = currentStatus.icon;
  const currentReminder = REMINDERS.find(r => r.value === formData.reminder) || REMINDERS[2];
  const ReminderIcon = currentReminder.icon;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="inline-block align-bottom bg-white dark:bg-slate-900 rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
          >
            {/* Header avec gradient moderne */}
            <div className={`bg-gradient-to-r ${currentTypeConfig.gradient} px-6 pt-6 pb-5`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg">
                    <TypeIcon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                      <h3 className="text-xl font-bold text-white">
                      {t('activities.new')}
                    </h3>
                    <p className="text-white/80 text-sm mt-0.5">
                      {currentTypeConfig.description}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="bg-white dark:bg-slate-900 px-6 py-6">
              {/* Error message - style moderne */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-700/30 rounded-xl flex items-start gap-3 shadow-sm"
                >
                  <div className="w-8 h-8 bg-red-100 dark:bg-red-800/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  </div>
                  <p className="text-red-700 dark:text-red-300 text-sm flex-1">{error}</p>
                </motion.div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="space-y-5">
                  {/* Type d'activité - Sélecteur visuel amélioré */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                      {t('activities.type')}
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {Object.entries(ACTIVITY_TYPES).map(([key, config]) => {
                        const Icon = config.icon;
                        const isSelected = formData.type === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, type: key }))}
                            className={`group relative flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all duration-200 ${
                              isSelected
                                ? `${config.bgColor} ${config.borderColor} shadow-md scale-[1.02]`
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 hover:shadow-sm'
                            }`}
                          >
                            <Icon className={`w-5 h-5 transition-all duration-200 ${
                              isSelected ? config.color : 'text-slate-400 group-hover:text-slate-500'
                            }`} />
                            <span className={`text-xs font-medium transition-all duration-200 ${
                              isSelected ? config.color : 'text-slate-500'
                            }`}>
                              {t(config.labelKey)}
                            </span>
                            {isSelected && (
                              <motion.div
                                layoutId="activeTab"
                                className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-current rounded-full"
                                style={{ color: config.color.replace('text', 'bg') }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sujet */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      {t('activities.subject')} {formData.type !== 'note' && <span className="text-red-500">*</span>}
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MessageSquare className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                      </div>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder={currentTypeConfig.placeholder}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      {t('activities.description_label')}
                    </label>
                    <div className="relative group">
                      <div className="absolute top-3 left-3 pointer-events-none">
                        <NotebookPen className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                      </div>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        placeholder={t('activities.description_placeholder')}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 resize-none"
                      />
                    </div>
                  </div>

                  {formData.type !== 'note' && (
                    <>
                      {/* Date et Priorité */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">
                            {t('activities.due_date')}
                          </label>
                          <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <CalendarPlus className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                              type="datetime-local"
                              name="due_date"
                              value={formData.due_date}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">
                            {t('common.priority')}
                          </label>
                          <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <PriorityIcon className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <select
                              name="priority"
                              value={formData.priority}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 appearance-none cursor-pointer"
                            >
                              {PRIORITIES.map(priority => (
                                <option key={priority.value} value={priority.value}>
                                  {priority.emoji} {t(priority.labelKey)}
                                </option>
                              ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Assignation et Statut */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">
                            {t('activities.assigned_to')}
                          </label>
                          <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <UserCircle2 className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <select
                              name="assigned_to"
                              value={formData.assigned_to}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 appearance-none cursor-pointer"
                            >
                              <option value="">{t('activities.not_assigned')}</option>
                              {users.map(user => (
                                <option key={user.id} value={user.id}>{user.name}</option>
                              ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            </div>
                          </div>
                          {loadingUsers && (
                            <div className="flex items-center gap-2 mt-2">
                              <Loader2 className="w-3 h-3 text-slate-400 animate-spin" />
                              <p className="text-xs text-slate-400">{t('common.loading')}</p>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">
                            {t('common.status')}
                          </label>
                          <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <StatusIcon className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <select
                              name="status"
                              value={formData.status}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 appearance-none cursor-pointer"
                            >
                              {STATUSES.map(status => (
                                <option key={status.value} value={status.value}>
                                  {status.emoji} {t(status.labelKey)}
                                </option>
                              ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Rappel */}
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                          {t('activities.reminder')}
                        </label>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <ReminderIcon className="h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                          </div>
                          <select
                            name="reminder"
                            value={formData.reminder}
                            onChange={handleChange}
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 appearance-none cursor-pointer"
                          >
                            {REMINDERS.map(reminder => (
                              <option key={reminder.value} value={reminder.value}>
                                {reminder.emoji} {t(reminder.labelKey)}
                              </option>
                            ))}
                          </select>
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <ChevronDown className="h-4 w-4 text-slate-400" />
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                
                {/* Actions - style moderne */}
                <div className="mt-8 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all duration-200"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 overflow-hidden"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t('common.saving')}</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 transition-transform group-hover:scale-110" />
                        <span>{t('common.save')}</span>
                        <Sparkles className="w-4 h-4 transition-transform group-hover:rotate-12" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};

export default ActivityForm;