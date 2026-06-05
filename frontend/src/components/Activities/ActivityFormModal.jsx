import React, { useState } from 'react';
import { X, AlertCircle, Calendar, Flag, FileText, Phone, Mail, Users, CheckSquare, Clock, Sparkles, Zap, Bell } from 'lucide-react';
import { createActivity } from '../../services/activityService';

const ActivityFormModal = ({ leadId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    type: 'call',
    subject: '',
    description: '',
    due_date: '',
    priority: 'medium',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeField, setActiveField] = useState(null);

  const activityTypes = [
    { value: 'call', label: 'Appel téléphonique', icon: Phone, color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50', textColor: 'text-blue-700', borderColor: 'border-blue-200', description: 'Appel commercial ou de suivi' },
    { value: 'email', label: 'Email', icon: Mail, color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-50', textColor: 'text-purple-700', borderColor: 'border-purple-200', description: 'Envoi d\'email professionnel' },
    { value: 'meeting', label: 'Réunion', icon: Users, color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-50', textColor: 'text-emerald-700', borderColor: 'border-emerald-200', description: 'Réunion physique ou visioconférence' },
    { value: 'task', label: 'Tâche', icon: CheckSquare, color: 'from-amber-500 to-amber-600', bgColor: 'bg-amber-50', textColor: 'text-amber-700', borderColor: 'border-amber-200', description: 'Action à réaliser' },
    { value: 'note', label: 'Note', icon: FileText, color: 'from-gray-500 to-gray-600', bgColor: 'bg-gray-50', textColor: 'text-gray-700', borderColor: 'border-gray-200', description: 'Prise de note rapide' },
  ];

  const priorities = [
    { value: 'low', label: 'Basse priorité', icon: Flag, color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', emoji: '🟢' },
    { value: 'medium', label: 'Priorité moyenne', icon: Clock, color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', emoji: '🟡' },
    { value: 'high', label: 'Haute priorité', icon: Zap, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', emoji: '🔴' },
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
    // Animation feedback
    const element = document.getElementById(`type-${type}`);
    if (element) {
      element.classList.add('scale-95');
      setTimeout(() => element.classList.remove('scale-95'), 200);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subject && formData.type !== 'note') {
      setError('Le sujet est obligatoire pour cette activité');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await createActivity({
        ...formData,
        lead_id: leadId,
      });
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
  const currentPriority = priorities.find(p => p.value === formData.priority);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop avec animation */}
        <div
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity duration-300"
          onClick={onClose}
        />

        {/* Modal avec animation d'entrée */}
        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all duration-300 ease-out sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full animate-in fade-in slide-in-from-bottom-4">
          
          {/* Header avec dégradé dynamique */}
          <div className={`bg-gradient-to-r ${currentType?.color || 'from-indigo-600 to-indigo-700'} px-6 py-6 sm:p-8 relative overflow-hidden`}>
            {/* Effet de particules */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-3xl" />
            </div>
            
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  {currentType && <currentType.icon className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    Nouvelle activité
                  </h3>
                  <p className="text-white/90 text-sm mt-1 flex items-center gap-2">
                    <Sparkles className="w-3 h-3" />
                    {currentType?.description}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-white/80 hover:text-white transition-all hover:rotate-90 duration-300 p-1"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit} className="px-6 py-8 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
            
            {/* Message d'erreur animé */}
            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex gap-3 animate-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Type Selection avec cartes modernes */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-600" />
                Type d'activité *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activityTypes.map((type) => {
                  const Icon = type.icon;
                  const isSelected = formData.type === type.value;
                  return (
                    <button
                      id={`type-${type.value}`}
                      key={type.value}
                      type="button"
                      onClick={() => handleTypeSelect(type.value)}
                      className={`group relative p-4 rounded-xl border-2 transition-all duration-300 text-left overflow-hidden ${
                        isSelected
                          ? `${type.bgColor} ${type.borderColor} shadow-lg scale-[1.02]`
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-white/20 to-transparent rounded-bl-full" />
                      )}
                      <div className="relative">
                        <div className={`flex items-center gap-2 mb-2 ${isSelected ? type.textColor : 'text-gray-600'}`}>
                          <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isSelected ? type.textColor : ''}`} />
                          <span className="font-semibold text-sm">{type.label}</span>
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-1">{type.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subject avec effet de focus */}
            <div>
              <label htmlFor="subject" className="block text-sm font-semibold text-gray-900 mb-2">
                Sujet {formData.type !== 'note' && <span className="text-red-500">*</span>}
              </label>
              <div className={`relative transition-all duration-300 ${activeField === 'subject' ? 'transform scale-[1.01]' : ''}`}>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  onFocus={() => setActiveField('subject')}
                  onBlur={() => setActiveField(null)}
                  placeholder={`Ex: ${
                    formData.type === 'call' ? 'Appel de relance client' :
                    formData.type === 'email' ? 'Envoi du devis personnalisé' :
                    formData.type === 'meeting' ? 'Réunion stratégique' :
                    formData.type === 'task' ? 'Préparer la présentation commerciale' :
                    'Ajouter une note importante...'
                  }`}
                  className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
                {formData.subject && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  </div>
                )}
              </div>
            </div>

            {/* Description avec animation */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-2">
                Description détaillée
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="📝 Décrivez les détails de votre activité, les points importants à retenir, ou les actions spécifiques à réaliser..."
                className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
              />
            </div>

            {/* Date et Priorité */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="due_date" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  Date d'échéance
                </label>
                <input
                  id="due_date"
                  type="datetime-local"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleChange}
                  min={getCurrentDateMin()}
                  className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                />
              </div>

              <div>
                <label htmlFor="priority" className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Flag className="w-4 h-4 text-indigo-600" />
                  Niveau de priorité
                </label>
                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                  style={{
                    backgroundColor: currentPriority?.bgColor,
                    color: currentPriority?.color
                  }}
                >
                  {priorities.map(priority => (
                    <option key={priority.value} value={priority.value} className="py-2">
                      {priority.emoji} {priority.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Aperçu rapide */}
            {formData.due_date && (
              <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <span className="text-gray-700">Échéance prévue le :</span>
                  <span className="font-semibold text-indigo-700">
                    {new Date(formData.due_date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>
            )}
          </form>

          {/* Footer avec effets hover */}
          <div className="bg-gray-50 px-6 py-4 sm:p-6 flex items-center justify-end gap-3 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl text-gray-700 font-medium hover:bg-gray-100 transition-all duration-300 hover:scale-105"
            >
              Annuler
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className="relative overflow-hidden px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105"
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

      {/* Styles additionnels */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slide-in-from-bottom-4 {
          from { 
            transform: translateY(1rem);
            opacity: 0;
          }
          to { 
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        .animate-in {
          animation-duration: 0.3s;
          animation-fill-mode: both;
        }
        
        .fade-in {
          animation-name: fade-in;
        }
        
        .slide-in-from-bottom-4 {
          animation-name: slide-in-from-bottom-4;
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #c7d2fe;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #818cf8;
        }
      `}</style>
    </div>
  );
};

export default ActivityFormModal;