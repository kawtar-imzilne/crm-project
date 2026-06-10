import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  X, AlertCircle, Calendar, Flag, FileText, Phone, Mail, Users, CheckSquare, Clock,
  Sparkles, Zap, Bell, ChevronDown, User, MapPin, Video, CheckCircle2, AlertTriangle
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { createActivity } from '../../services/activityService';

const ActivityFormModal = ({ leadId, onClose, onSuccess }) => {
  const { t } = useSettings();
  const [formData, setFormData] = useState({
    type: 'task',
    subject: '',
    description: '',
    due_date: '',
    priority: 'medium',
    assigned_to: '',
    status: 'pending',
    reminder: '30_minutes',
    call_duration: '',
    call_result: '',
    email_status: 'draft',
    meeting_location: '',
    meeting_type: 'physical',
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
        console.error('Error loading users:', err);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  const activityTypes = [
    {
      value: 'task',
      label: t('activities.task'),
      icon: CheckSquare,
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200',
      description: t('activities.task_desc')
    },
    {
      value: 'call',
      label: t('activities.call'),
      icon: Phone,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      description: t('activities.call_desc')
    },
    {
      value: 'email',
      label: t('activities.email'),
      icon: Mail,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200',
      description: t('activities.email_desc')
    },
    {
      value: 'meeting',
      label: t('activities.meeting'),
      icon: Users,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200',
      description: t('activities.meeting_desc')
    },
    {
      value: 'note',
      label: t('activities.note'),
      icon: FileText,
      color: 'from-gray-500 to-gray-600',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-700',
      borderColor: 'border-gray-200',
      description: t('activities.note_desc')
    },
  ];

  const priorities = [
    { value: 'low', label: t('activities.priority_low'), color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', emoji: '🟢' },
    { value: 'medium', label: t('activities.priority_medium'), color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', emoji: '🟡' },
    { value: 'high', label: t('activities.priority_high'), color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', emoji: '🔴' },
  ];

  const callResults = [
    { value: 'no_answer', label: t('activities.call_result_no_answer') },
    { value: 'interested', label: t('activities.call_result_interested') },
    { value: 'follow_up', label: t('activities.call_result_follow_up') },
    { value: 'not_interested', label: t('activities.call_result_not_interested') },
    { value: 'callback', label: t('activities.call_result_callback') },
  ];

  const emailStatuses = [
    { value: 'draft', label: '📝 ' + t('activities.email_draft') },
    { value: 'sent', label: '✉️ ' + t('activities.email_sent') },
    { value: 'opened', label: '👁️ ' + t('activities.email_opened') },
    { value: 'failed', label: '❌ ' + t('activities.email_failed') },
  ];

  const meetingTypes = [
    { value: 'physical', label: '🏢 ' + t('activities.meeting_physical') },
    { value: 'videocall', label: '📹 ' + t('activities.meeting_videocall') },
    { value: 'zoom', label: 'Zoom' },
    { value: 'googlemeet', label: 'Google Meet' },
  ];


  const getCurrentDateMin = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleTypeSelect = (type) => {
    setFormData(prev => ({ ...prev, type }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.subject && formData.type !== 'note') {
      setError(t('activities.subject_required'));
      return;
    }

    if (formData.type === 'note' && !formData.subject && !formData.description) {
      setError(t('activities.subject_or_description_required'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        lead_id: leadId,
      };

      // Nettoyer les champs non nécessaires selon le type
      if (formData.type === 'note') {
        delete payload.due_date;
        delete payload.priority;
        delete payload.assigned_to;
        delete payload.status;
        delete payload.reminder;
        delete payload.call_duration;
        delete payload.call_result;
        delete payload.email_status;
        delete payload.meeting_location;
        delete payload.meeting_type;
      } else if (formData.type === 'call') {
        delete payload.priority;
        delete payload.status;
        delete payload.reminder;
        delete payload.email_status;
        delete payload.meeting_location;
        delete payload.meeting_type;
      } else if (formData.type === 'email') {
        delete payload.priority;
        delete payload.status;
        delete payload.reminder;
        delete payload.due_date;
        delete payload.call_duration;
        delete payload.call_result;
        delete payload.meeting_location;
        delete payload.meeting_type;
      } else if (formData.type === 'meeting') {
        delete payload.priority;
        delete payload.status;
        delete payload.reminder;
        delete payload.call_duration;
        delete payload.call_result;
        delete payload.email_status;
      }

      await createActivity(payload);
      onSuccess();
    } catch (err) {
      console.error('Error creating activity:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.errors) {
        const errors = err.response.data.errors;
        const firstError = Object.values(errors)[0]?.[0];
        setError(firstError || t('activities.create_error'));
      } else {
        setError(t('activities.create_error'));
      }
    } finally {
      setLoading(false);
    }
  };

  const currentType = activityTypes.find(t => t.value === formData.type);

  const renderTaskFields = () => (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="due_date" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-600" />
            {t('activities.due_date')}
          </label>
          <input
            id="due_date"
            type="datetime-local"
            name="due_date"
            value={formData.due_date}
            onChange={handleChange}
            min={getCurrentDateMin()}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all"
          />
        </div>

        <div>
          <label htmlFor="priority" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-600" />
            {t('common.priority')}
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all cursor-pointer"
          >
            {priorities.map(p => (
              <option key={p.value} value={p.value}>{p.emoji} {p.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="assigned_to" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <User className="w-4 h-4 text-amber-600" />
            {t('common.assigned_to')}
          </label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all cursor-pointer"
          >
            <option value="">{t('common.none')}</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
          {loadingUsers && <p className="text-xs text-gray-400 mt-1">{t('common.loading')}</p>}
        </div>

        <div>
          <label htmlFor="status" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600" />
            {t('common.status')}
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all cursor-pointer"
          >
            <option value="pending">{t('status.pending')}</option>
            <option value="in_progress">{t('status.in_progress')}</option>
            <option value="completed">{t('status.completed')}</option>
            <option value="cancelled">{t('status.cancelled')}</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="reminder" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          {t('activities.reminder')}
        </label>
        <select
          id="reminder"
          name="reminder"
          value={formData.reminder}
          onChange={handleChange}
          className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all cursor-pointer"
        >
          <option value="30_minutes">{t('activities.reminder_30min')}</option>
          <option value="1_hour">{t('activities.reminder_1hour')}</option>
          <option value="1_day">{t('activities.reminder_1day')}</option>
        </select>
      </div>
    </>
  );

  const renderCallFields = () => (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="assigned_to" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            {t('common.assigned_to')}
          </label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
          >
            <option value="">{t('common.none')}</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="due_date" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            {t('activities.call_date')}
          </label>
          <input
            id="due_date"
            type="datetime-local"
            name="due_date"
            value={formData.due_date}
            onChange={handleChange}
            min={getCurrentDateMin()}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="call_duration" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            {t('activities.call_duration')}
          </label>
          <input
            id="call_duration"
            type="number"
            name="call_duration"
            value={formData.call_duration}
            onChange={handleChange}
            placeholder={t('activities.call_duration_placeholder')}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>

        <div>
          <label htmlFor="call_result" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Phone className="w-4 h-4 text-blue-600" />
            {t('activities.call_result')}
          </label>
          <select
            id="call_result"
            name="call_result"
            value={formData.call_result}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
          >
            <option value="">{t('common.select')}...</option>
            {callResults.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>
    </>
  );

  const renderEmailFields = () => (
    <>
      <div>
        <label htmlFor="assigned_to" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <User className="w-4 h-4 text-purple-600" />
          {t('common.assigned_to')}
        </label>
        <select
          id="assigned_to"
          name="assigned_to"
          value={formData.assigned_to}
          onChange={handleChange}
          className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all cursor-pointer"
        >
          <option value="">{t('common.none')}</option>
          {users.map(user => (
            <option key={user.id} value={user.id}>{user.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="email_status" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Mail className="w-4 h-4 text-purple-600" />
          {t('activities.email_status')}
        </label>
        <select
          id="email_status"
          name="email_status"
          value={formData.email_status}
          onChange={handleChange}
          className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all cursor-pointer"
        >
          {emailStatuses.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
    </>
  );

  const renderMeetingFields = () => (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="assigned_to" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600" />
            {t('common.assigned_to')}
          </label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
          >
            <option value="">{t('common.none')}</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="due_date" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            {t('activities.meeting_datetime')}
          </label>
          <input
            id="due_date"
            type="datetime-local"
            name="due_date"
            value={formData.due_date}
            onChange={handleChange}
            min={getCurrentDateMin()}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="meeting_type" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Video className="w-4 h-4 text-emerald-600" />
            {t('activities.meeting_type')}
          </label>
          <select
            id="meeting_type"
            name="meeting_type"
            value={formData.meeting_type}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
          >
            {meetingTypes.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="meeting_location" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            {t('activities.meeting_location')}
          </label>
          <input
            id="meeting_location"
            type="text"
            name="meeting_location"
            value={formData.meeting_location}
            onChange={handleChange}
            placeholder={t('activities.meeting_location_placeholder')}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>
      </div>
    </>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all">
        {/* Header */}
        <div className={`bg-gradient-to-r ${currentType?.color || 'from-indigo-600 to-indigo-700'} px-6 py-8`}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                {currentType && <currentType.icon className="w-8 h-8 text-white" />}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">{t('activities.form_title')}</h2>
                <p className="text-white/90 text-sm mt-1">{currentType?.description}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="px-6 py-8 space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto">
          {/* Error message */}
          {error && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Type Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              {t('activities.type')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {activityTypes.map((type) => {
                const Icon = type.icon;
                const isSelected = formData.type === type.value;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => handleTypeSelect(type.value)}
                    className={`p-3 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? `${type.bgColor} ${type.borderColor} ring-2 ring-offset-2 ring-offset-white`
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-2 ${isSelected ? type.textColor : 'text-gray-600'}`} />
                    <div className="text-xs font-semibold">{type.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subject */}
          <div>
            <label htmlFor="subject" className="block text-sm font-semibold text-gray-900 mb-2">
              {t('activities.subject')} {formData.type !== 'note' && <span className="text-red-500">*</span>}
            </label>
            <input
              id="subject"
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder={t('activities.subject_placeholder')}
              className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-2">
              {t('common.description')}
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder={t('activities.description_placeholder')}
              className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
            />
          </div>

          {/* Dynamic fields based on type */}
          {formData.type === 'task' && renderTaskFields()}
          {formData.type === 'call' && renderCallFields()}
          {formData.type === 'email' && renderEmailFields()}
          {formData.type === 'meeting' && renderMeetingFields()}
        </form>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition-colors"
          >
            {t('activities.cancel')}
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-medium hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                <span>{t('activities.creating')}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t('activities.create')}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivityFormModal;