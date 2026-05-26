import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  X, AlertCircle, Calendar, Flag, FileText, Phone, Mail, Users, CheckSquare, Clock,
  Sparkles, Zap, Bell, ChevronDown, User, MapPin, Video, CheckCircle2, AlertTriangle
} from 'lucide-react';
import { createActivity } from '../../services/activityService';

const ActivityFormModal = ({ leadId, onClose, onSuccess }) => {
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
        console.error('Erreur chargement des utilisateurs :', err);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  const activityTypes = [
    {
      value: 'task',
      label: 'Tâche',
      icon: CheckSquare,
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200',
      description: 'Action à réaliser'
    },
    {
      value: 'call',
      label: 'Appel téléphonique',
      icon: Phone,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      description: 'Appel commercial ou de suivi'
    },
    {
      value: 'email',
      label: 'Email',
      icon: Mail,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200',
      description: 'Envoi d\'email professionnel'
    },
    {
      value: 'meeting',
      label: 'Réunion',
      icon: Users,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200',
      description: 'Réunion physique ou visioconférence'
    },
    {
      value: 'note',
      label: 'Note',
      icon: FileText,
      color: 'from-gray-500 to-gray-600',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-700',
      borderColor: 'border-gray-200',
      description: 'Prise de note rapide'
    },
  ];

  const priorities = [
    { value: 'low', label: 'Basse priorité', color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', emoji: '🟢' },
    { value: 'medium', label: 'Priorité moyenne', color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', emoji: '🟡' },
    { value: 'high', label: 'Haute priorité', color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', emoji: '🔴' },
  ];

  const callResults = [
    { value: 'no_answer', label: 'Pas de réponse' },
    { value: 'interested', label: 'Intéressé' },
    { value: 'follow_up', label: 'Suivi nécessaire' },
    { value: 'not_interested', label: 'Pas intéressé' },
    { value: 'callback', label: 'Rappel plus tard' },
  ];

  const emailStatuses = [
    { value: 'draft', label: '📝 Brouillon' },
    { value: 'sent', label: '✉️ Envoyé' },
    { value: 'opened', label: '👁️ Ouvert' },
    { value: 'failed', label: '❌ Échoué' },
  ];

  const meetingTypes = [
    { value: 'physical', label: '🏢 Physique' },
    { value: 'videocall', label: '📹 Appel vidéo' },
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
      setError('Le sujet est obligatoire pour cette activité');
      return;
    }

    if (formData.type === 'note' && !formData.subject && !formData.description) {
      setError('Veuillez ajouter au moins un sujet ou une description');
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
      console.error('Erreur création activité:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.errors) {
        const errors = err.response.data.errors;
        const firstError = Object.values(errors)[0]?.[0];
        setError(firstError || 'Erreur lors de la création');
      } else {
        setError('Erreur lors de la création de l\'activité');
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
            Date d'échéance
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
            Priorité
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
            Assigné à
          </label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all cursor-pointer"
          >
            <option value="">Aucun</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
          {loadingUsers && <p className="text-xs text-gray-400 mt-1">Chargement...</p>}
        </div>

        <div>
          <label htmlFor="status" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-600" />
            Statut
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all cursor-pointer"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="reminder" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          Rappel
        </label>
        <select
          id="reminder"
          name="reminder"
          value={formData.reminder}
          onChange={handleChange}
          className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all cursor-pointer"
        >
          <option value="30_minutes">30 minutes avant</option>
          <option value="1_hour">1 heure avant</option>
          <option value="1_day">1 jour avant</option>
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
            Assigné à
          </label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
          >
            <option value="">Aucun</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="due_date" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            Date d'appel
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
            Durée (min)
          </label>
          <input
            id="call_duration"
            type="number"
            name="call_duration"
            value={formData.call_duration}
            onChange={handleChange}
            placeholder="Ex: 15"
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>

        <div>
          <label htmlFor="call_result" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Phone className="w-4 h-4 text-blue-600" />
            Résultat
          </label>
          <select
            id="call_result"
            name="call_result"
            value={formData.call_result}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
          >
            <option value="">Sélectionner...</option>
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
          Assigné à
        </label>
        <select
          id="assigned_to"
          name="assigned_to"
          value={formData.assigned_to}
          onChange={handleChange}
          className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all cursor-pointer"
        >
          <option value="">Aucun</option>
          {users.map(user => (
            <option key={user.id} value={user.id}>{user.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="email_status" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Mail className="w-4 h-4 text-purple-600" />
          Statut de l'email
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
            Assigné à
          </label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
          >
            <option value="">Aucun</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="due_date" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            Date et heure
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
            Type de réunion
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
            Lieu / Lien
          </label>
          <input
            id="meeting_location"
            type="text"
            name="meeting_location"
            value={formData.meeting_location}
            onChange={handleChange}
            placeholder="Ex: Salle A ou https://zoom.us/..."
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
                <h2 className="text-2xl font-bold text-white">Nouvelle activité</h2>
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
              Type d'activité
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
              Sujet {formData.type !== 'note' && <span className="text-red-500">*</span>}
            </label>
            <input
              id="subject"
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Décrivez votre activité..."
              className="w-full rounded-lg border-2 border-gray-200 px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-2">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder="Ajoutez des détails..."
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
            Annuler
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
                <span>Création en cours...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Créer l'activité</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivityFormModal;