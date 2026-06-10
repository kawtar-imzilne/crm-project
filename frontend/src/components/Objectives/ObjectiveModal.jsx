import { useEffect, useState } from 'react';
import { X, Check, AlertTriangle, UserPlus, Users } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { OBJECTIVE_TYPES } from '../../constants/objectiveConfig';
import { getUsers } from '../../services/userService';

export default function ObjectiveModal({ isOpen, onClose, onSuccess, objectiveToEdit = null }) {
  const { t } = useSettings();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const isEditMode = !!objectiveToEdit;

  const [formData, setFormData] = useState({
    title: '',
    type: 'revenue',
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

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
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
      setStep(1);
      setFormData({
        title: '',
        type: 'revenue',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
        description: '',
        target_amount: '',
        bonus_percent: '',
        assigned_users: []
      });
    } catch (err) {
      setError(err.response?.data?.message || t('objectives.save_error'));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentConfig = OBJECTIVE_TYPES[formData.type];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="glass-card rounded-2xl shadow-2xl max-w-md w-full border border-white/20 animate-slideUp">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {isEditMode ? t('objectives.edit_title') : t('objectives.new_title')}
            </h2>
            <button onClick={onClose} className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/50">
              <X className="h-5 w-5" />
            </button>
          </div>
          {!isEditMode && (
            <div className="flex mt-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                    step >= i ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {step > i ? <Check className="h-4 w-4" /> : i}
                  </div>
                  {i < 3 && <div className={`flex-1 h-0.5 mx-2 transition-all ${step > i ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50/80 border border-red-200 text-red-600 text-sm flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('objectives.name')}</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  placeholder={t('objectives.title_placeholder')}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('common.type')}</label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(OBJECTIVE_TYPES).map(([type, config]) => {
                    const Icon = config.icon;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, type })}
                        className={`p-3 rounded-xl border text-center transition-all ${
                          formData.type === type 
                            ? 'border-blue-500 bg-blue-50/80 shadow-lg scale-105' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className={`h-5 w-5 mx-auto mb-2 ${formData.type === type ? 'text-blue-600' : 'text-gray-400'}`} />
                        <p className={`text-xs ${formData.type === type ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>{config.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">{t('objectives.start_date')}</label>
                  <input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">{t('objectives.end_date')}</label>
                  <input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('common.description')}</label>
                <textarea rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl resize-none" placeholder={t('common.description') + '...'} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('objectives.target')} ({currentConfig.unit})</label>
                <input type="number" value={formData.target_amount} onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t('objectives.bonus_percent')}</label>
                <input type="number" value={formData.bonus_percent} onChange={(e) => setFormData({ ...formData, bonus_percent: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 border border-gray-200 rounded-xl" placeholder="10" />
              </div>
              <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <UserPlus className="w-4 h-4 inline mr-1.5" />
                  {t('objectives.assign_members')}
                </label>
                {users.length === 0 ? (
                  <p className="text-xs text-gray-400">{t('objectives.no_users')}</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {users.map((u) => {
                      const selected = formData.assigned_users.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                            selected ? 'border-blue-400 bg-blue-50/80' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                            selected ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                          }`}>
                            {selected && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                            {(u.name || u.email || "U").charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{u.name || u.email}</p>
                            <p className="text-xs text-gray-400 truncate">{u.email}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {(step === 3 || isEditMode) && (
            <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-5 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">{t('objectives.name')}</span><span className="font-semibold text-gray-900">{formData.title}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">{t('common.type')}</span><span className="font-semibold text-gray-900">{currentConfig.title}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">{t('objectives.period')}</span><span className="font-semibold text-gray-900">{new Date(formData.start_date).toLocaleDateString('fr-FR')} → {new Date(formData.end_date).toLocaleDateString('fr-FR')}</span></div>
              <div className="flex justify-between pt-2 border-t border-gray-200"><span className="text-gray-500">{t('objectives.target')}</span><span className="font-bold text-green-600 text-lg">{parseFloat(formData.target_amount || 0).toLocaleString('fr-FR')} {currentConfig.unit}</span></div>
              {formData.bonus_percent && <div className="flex justify-between"><span className="text-gray-500">{t('objectives.bonus')}</span><span className="font-semibold text-orange-600">{formData.bonus_percent}%</span></div>}
              {formData.assigned_users.length > 0 && (
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-500">{t('objectives.members')}</span>
                  <span className="font-semibold text-gray-900">{formData.assigned_users.length} {t('objectives.assigned_count')}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-6 mt-2 border-t border-gray-100">
            {!isEditMode && step > 1 && (
              <button onClick={() => { setStep(step - 1); setError(''); }} className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 text-sm font-semibold hover:bg-gray-50/50">
                {t('common.previous')}
              </button>
            )}
            {!isEditMode && step < 3 ? (
              <button onClick={handleNext} className="flex-1 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg">
                {t('common.next')}
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="flex-1 px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl text-sm font-semibold disabled:opacity-50">
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : (isEditMode ? t('common.update') : t('objectives.create'))}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
