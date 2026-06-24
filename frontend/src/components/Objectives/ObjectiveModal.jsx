import { useEffect, useState } from 'react';
import { X, Check, AlertTriangle, Users, User, Search, ChevronDown } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import useObjectiveTypes from '../../hooks/useObjectiveTypes';
import { getUsers } from '../../services/userService';

export default function ObjectiveModal({ isOpen, onClose, onSuccess, objectiveToEdit = null }) {
  const { types: OBJECTIVE_TYPES } = useObjectiveTypes();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [modeHover, setModeHover] = useState(null);
  const isEditMode = !!objectiveToEdit;

  const [formData, setFormData] = useState({
    title: '',
    type: 'revenue',
    mode: 'individual',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    description: '',
    target_amount: '',
    bonus_percent: '',
    assigned_users: []
  });

  useEffect(() => {
    if (isOpen) {
      getUsers().then(res => setUsers(res.data || [])).catch(() => {});
      if (objectiveToEdit) {
        setFormData({
          title: objectiveToEdit.title || '',
          type: objectiveToEdit.type || 'revenue',
          mode: objectiveToEdit.mode || 'individual',
          start_date: objectiveToEdit.start_date?.split('T')[0] || new Date().toISOString().split('T')[0],
          end_date: objectiveToEdit.end_date?.split('T')[0] || new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
          description: objectiveToEdit.description || '',
          target_amount: objectiveToEdit.target_amount?.toString() || '',
          bonus_percent: objectiveToEdit.bonus_percent?.toString() || '',
          assigned_users: objectiveToEdit.users?.map(u => u.id) || []
        });
        setStep(1);
      }
    }
  }, [objectiveToEdit, isOpen]);

  const handleNext = () => {
    if (step === 1) {
      if (!formData.title.trim()) {
        setError(t('objectives.title_required'));
        return;
      }
      if (!formData.start_date || !formData.end_date) {
        setError(t('objectives.dates_required'));
        return;
      }
      if (formData.mode === 'individual' && formData.assigned_users.length !== 1) {
        setError('Sélectionnez exactement un membre pour un objectif individuel');
        return;
      }
      if (formData.mode === 'team' && formData.assigned_users.length < 1) {
        setError('Sélectionnez au moins un membre pour un objectif d\'équipe');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (!formData.target_amount || parseFloat(formData.target_amount) <= 0) {
        setError(t('objectives.target_required'));
        return;
      }
      setError('');
      setStep(3);
    }
  };

  const toggleUser = (userId) => {
    setFormData(prev => {
      const exists = prev.assigned_users.includes(userId);
      return {
        ...prev,
        assigned_users: exists
          ? prev.assigned_users.filter(id => id !== userId)
          : [...prev.assigned_users, userId]
      };
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        mode: formData.mode,
        target_amount: parseFloat(formData.target_amount),
        start_date: formData.start_date,
        end_date: formData.end_date,
        ...(formData.bonus_percent && { bonus_percent: parseInt(formData.bonus_percent) }),
        assigned_users: formData.assigned_users
      };

      if (isEditMode && objectiveToEdit?.id) {
        await onSuccess(objectiveToEdit.id, payload, true);
      } else {
        await onSuccess(null, payload, false);
      }

      onClose();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || t('objectives.save_error'));
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setError('');
    setFormData({
      title: '',
      type: 'revenue',
      mode: 'individual',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
      description: '',
      target_amount: '',
      bonus_percent: '',
      assigned_users: []
    });
  };

  const getSelectedUserNames = () => {
    return formData.assigned_users
      .map(id => users.find(u => u.id === id))
      .filter(Boolean)
      .map(u => u.name || u.email);
  };

  const getMemberSummary = () => {
    if (formData.mode === 'individual') {
      const name = getSelectedUserNames()[0];
      return name ? `Objectif individuel pour ${name}` : 'Objectif individuel';
    }
    const count = formData.assigned_users.length;
    return `Objectif d'équipe pour ${count} membre${count > 1 ? 's' : ''}`;
  };

  if (!isOpen) return null;

  const EXCLUDED_TYPES = ['conversion', 'new_clients'];
  const allowedTypes = Object.entries(OBJECTIVE_TYPES).filter(([type]) => !EXCLUDED_TYPES.includes(type));
  const currentConfig = OBJECTIVE_TYPES[formData.type];
  const filteredUsers = users.filter(u =>
    (u.name || u.email || '').toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slideUp">
        {/* Header */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {isEditMode ? t('objectives.edit_title') : t('objectives.new_title')}
            </h2>
            <button onClick={onClose} className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/50 transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
          {!isEditMode && (
            <div className="flex mt-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                    step >= i ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {step > i ? <Check className="h-4 w-4" /> : i}
                  </div>
                  {i < 3 && <div className={`flex-1 h-0.5 mx-2 transition-all duration-500 ${step > i ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50/80 border border-red-200 text-red-600 text-sm flex items-start gap-3 animate-slideUp">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {/* ===== STEP 1: Informations générales ===== */}
          {step === 1 && (
            <div className="space-y-5">
              {/* Titre */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('objectives.name')}</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                  placeholder="Ex: Objectif Mai 2024"
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('common.type')}</label>
                <div className="grid grid-cols-3 gap-3">
                  {allowedTypes.map(([type, config]) => {
                    const Icon = config.icon;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, type })}
                        className={`p-3 rounded-xl border text-center transition-all duration-200 ${
                          formData.type === type
                            ? 'border-blue-500 bg-blue-50/80 shadow-lg shadow-blue-500/10 scale-105'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                        }`}
                      >
                        <Icon className={`h-5 w-5 mx-auto mb-2 transition-colors ${formData.type === type ? 'text-blue-600' : 'text-gray-400'}`} />
                        <p className={`text-xs transition-colors ${formData.type === type ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>{config.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mode de l'objectif */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Mode de l'objectif</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, mode: 'individual', assigned_users: formData.assigned_users.slice(0, 1) })}
                    onMouseEnter={() => setModeHover('individual')}
                    onMouseLeave={() => setModeHover(null)}
                    className={`group relative p-4 rounded-xl border-2 text-center transition-all duration-300 ${
                      formData.mode === 'individual'
                        ? 'border-blue-500 bg-blue-50/80 shadow-lg shadow-blue-500/15 scale-[1.02]'
                        : modeHover === 'individual'
                          ? 'border-blue-300 bg-blue-50/30 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {formData.mode === 'individual' && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center animate-scaleIn">
                        <Check className="h-3 w-3 text-white" strokeWidth={3} />
                      </div>
                    )}
                    <User className={`h-7 w-7 mx-auto mb-2 transition-all duration-300 ${
                      formData.mode === 'individual' ? 'text-blue-600 scale-110' : 'text-gray-400 group-hover:text-blue-400'
                    }`} />
                    <p className={`text-sm font-semibold transition-colors ${formData.mode === 'individual' ? 'text-blue-700' : 'text-gray-600 group-hover:text-gray-700'}`}>
                      Individuel
                    </p>
                    <p className="text-xs text-gray-400 mt-1">1 membre</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, mode: 'team' })}
                    onMouseEnter={() => setModeHover('team')}
                    onMouseLeave={() => setModeHover(null)}
                    className={`group relative p-4 rounded-xl border-2 text-center transition-all duration-300 ${
                      formData.mode === 'team'
                        ? 'border-purple-500 bg-purple-50/80 shadow-lg shadow-purple-500/15 scale-[1.02]'
                        : modeHover === 'team'
                          ? 'border-purple-300 bg-purple-50/30 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {formData.mode === 'team' && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center animate-scaleIn">
                        <Check className="h-3 w-3 text-white" strokeWidth={3} />
                      </div>
                    )}
                    <Users className={`h-7 w-7 mx-auto mb-2 transition-all duration-300 ${
                      formData.mode === 'team' ? 'text-purple-600 scale-110' : 'text-gray-400 group-hover:text-purple-400'
                    }`} />
                    <p className={`text-sm font-semibold transition-colors ${formData.mode === 'team' ? 'text-purple-700' : 'text-gray-600 group-hover:text-gray-700'}`}>
                      Équipe
                    </p>
                    <p className="text-xs text-gray-400 mt-1">Plusieurs membres</p>
                  </button>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Début</label>
                  <input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Fin</label>
                  <input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea rows="2" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl resize-none focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all" placeholder="Description..." />
              </div>

              {/* ===== Sélection des membres ===== */}
              <div className="pt-4 border-t border-gray-200">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  {formData.mode === 'team' ? (
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-purple-600" />
                      Membres de l'équipe
                      {formData.assigned_users.length > 0 && (
                        <span className="ml-1 px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">
                          {formData.assigned_users.length}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-blue-600" />
                      Membre assigné
                    </span>
                  )}
                </label>

                {/* Mode Individuel : select dropdown */}
                {formData.mode === 'individual' && (
                  <div className="relative">
                    <select
                      value={formData.assigned_users[0] || ''}
                      onChange={(e) => setFormData({ ...formData, assigned_users: e.target.value ? [parseInt(e.target.value)] : [] })}
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer pr-10"
                    >
                      <option value="">Sélectionner un membre...</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name || u.email}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  </div>
                )}

                {/* Mode Équipe : cards multi-select avec recherche */}
                {formData.mode === 'team' && (
                  <>
                    {/* Search */}
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Rechercher un membre..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all"
                      />
                    </div>

                    {/* User cards */}
                    <div className="max-h-48 overflow-y-auto space-y-2 custom-scrollbar pr-1">
                      {filteredUsers.length === 0 ? (
                        <p className="text-center text-sm text-gray-400 py-4">Aucun membre trouvé</p>
                      ) : (
                        filteredUsers.map((u) => {
                          const isSelected = formData.assigned_users.includes(u.id);
                          return (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => toggleUser(u.id)}
                              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all duration-200 ${
                                isSelected
                                  ? 'border-purple-500 bg-purple-50/80 shadow-md shadow-purple-500/10 scale-[1.01]'
                                  : 'border-gray-100 hover:border-purple-300 hover:bg-purple-50/30 hover:shadow-sm'
                              }`}
                            >
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all duration-200 ${
                                isSelected
                                  ? 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md'
                                  : 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-500'
                              }`}>
                                {(u.name || u.email || "U").charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`font-medium truncate text-sm ${isSelected ? 'text-purple-900' : 'text-gray-700'}`}>
                                  {u.name || u.email}
                                </p>
                                {u.name && <p className="text-xs text-gray-400 truncate">{u.email}</p>}
                              </div>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                                isSelected
                                  ? 'border-purple-500 bg-purple-500'
                                  : 'border-gray-300'
                              }`}>
                                {isSelected && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Selected chips */}
                    {formData.assigned_users.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 flex-wrap">
                          {formData.assigned_users.map(id => {
                            const u = users.find(user => user.id === id);
                            return u ? (
                              <span key={id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold border border-purple-200 transition-all animate-scaleIn">
                                <span className="w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center text-[10px] font-bold">
                                  {(u.name || "U").charAt(0).toUpperCase()}
                                </span>
                                {u.name || u.email}
                                <button type="button" onClick={() => toggleUser(u.id)} className="ml-0.5 hover:bg-purple-200 rounded-full p-0.5 transition-colors">
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* ===== STEP 2: Objectif & Bonus ===== */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Objectif ({currentConfig.unit})</label>
                <input
                  type="number"
                  value={formData.target_amount}
                  onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                  placeholder="0"
                />
                {formData.mode === 'team' && formData.assigned_users.length > 0 && formData.target_amount && (
                  <div className="mt-3 p-3 bg-purple-50/80 border border-purple-200 rounded-xl">
                    <p className="text-xs text-purple-600 font-semibold mb-1">Répartition par membre</p>
                    <p className="text-sm text-purple-800 font-bold">
                      {parseFloat(formData.target_amount / formData.assigned_users.length).toLocaleString('fr-FR')} {currentConfig.unit}
                      <span className="text-purple-500 font-normal ml-1">/ membre ({formData.assigned_users.length} membres)</span>
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Bonus (%)</label>
                <input
                  type="number"
                  value={formData.bonus_percent}
                  onChange={(e) => setFormData({ ...formData, bonus_percent: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                  placeholder="10"
                />
              </div>
            </div>
          )}

          {/* ===== STEP 3: Résumé ===== */}
          {(step === 3 || isEditMode) && (
            <div className="space-y-4">
              {/* Member summary banner */}
              <div className={`p-4 rounded-xl border-2 ${
                formData.mode === 'team'
                  ? 'bg-purple-50/80 border-purple-200'
                  : 'bg-blue-50/80 border-blue-200'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    formData.mode === 'team'
                      ? 'bg-gradient-to-br from-purple-500 to-indigo-600'
                      : 'bg-gradient-to-br from-blue-500 to-blue-600'
                  }`}>
                    {formData.mode === 'team'
                      ? <Users className="h-5 w-5 text-white" />
                      : <User className="h-5 w-5 text-white" />
                    }
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${formData.mode === 'team' ? 'text-purple-800' : 'text-blue-800'}`}>
                      {getMemberSummary()}
                    </p>
                    {formData.mode === 'team' && formData.assigned_users.length > 0 && (
                      <p className="text-xs text-purple-500 mt-0.5">
                        {getSelectedUserNames().join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Details card */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-5 space-y-3 text-sm border border-gray-200">
                <div className="flex justify-between">
                  <span className="text-gray-500">Titre</span>
                  <span className="font-semibold text-gray-900">{formData.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Type</span>
                  <span className="font-semibold text-gray-900">{currentConfig.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Période</span>
                  <span className="font-semibold text-gray-900">
                    {new Date(formData.start_date).toLocaleDateString('fr-FR')} → {new Date(formData.end_date).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-500">Cible</span>
                  <span className="font-bold text-green-600 text-lg">
                    {parseFloat(formData.target_amount || 0).toLocaleString('fr-FR')} {currentConfig.unit}
                  </span>
                </div>
                {formData.bonus_percent && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bonus</span>
                    <span className="font-semibold text-orange-600">{formData.bonus_percent}%</span>
                  </div>
                )}
                {formData.mode === 'team' && formData.assigned_users.length > 0 && (
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="text-gray-500">Répartition</span>
                    <span className="font-semibold text-purple-600">
                      {parseFloat(formData.target_amount / formData.assigned_users.length).toLocaleString('fr-FR')} {currentConfig.unit} / membre
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===== Navigation buttons ===== */}
          <div className="flex gap-3 pt-6 mt-2 border-t border-gray-100">
            {!isEditMode && step > 1 && (
              <button
                onClick={() => { setStep(step - 1); setError(''); }}
                className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-all"
              >
                Précédent
              </button>
            )}
            {!isEditMode && step < 3 ? (
              <button
                onClick={handleNext}
                className="flex-1 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-300"
              >
                Suivant
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-green-500/25 disabled:opacity-50 disabled:shadow-none hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                ) : (
                  isEditMode ? 'Mettre à jour' : 'Créer l\'objectif'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
