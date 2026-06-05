import { useState, useEffect } from 'react';
import { X, Plus, Pencil, Trash2, Check, AlertTriangle } from 'lucide-react';
import { getAllObjectiveTypes, createObjectiveType, updateObjectiveType, deleteObjectiveType } from '../../services/objectiveTypeService';

const ICON_OPTIONS = [
  'CircleDollarSign', 'Users', 'TrendingUp', 'CalendarDays',
  'UserPlus', 'Phone', 'Target', 'Activity', 'Star', 'Award',
];

export default function ObjectiveTypeManager({ isOpen, onClose }) {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ key: '', name: '', icon: 'Target', color: '#3B82F6', unit: '' });
  const [error, setError] = useState('');

  const loadTypes = () => {
    setLoading(true);
    getAllObjectiveTypes().then(res => setTypes(res.data?.data || [])).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { if (isOpen) loadTypes(); }, [isOpen]);

  const resetForm = () => {
    setForm({ key: '', name: '', icon: 'Target', color: '#3B82F6', unit: '' });
    setEditingId(null);
    setError('');
  };

  const handleEdit = (t) => {
    setForm({ key: t.key, name: t.name, icon: t.icon, color: t.color, unit: t.unit || '' });
    setEditingId(t.id);
    setError('');
  };

  const notifyChanged = () => window.dispatchEvent(new Event('objectiveTypesChanged'));

  const handleSave = async () => {
    if (!form.name.trim() || !form.key.trim()) {
      setError('Le nom et la clé sont requis');
      return;
    }
    setError('');
    try {
      if (editingId) {
        await updateObjectiveType(editingId, form);
      } else {
        await createObjectiveType(form);
      }
      resetForm();
      loadTypes();
      notifyChanged();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce type d\'objectif ?')) return;
    try {
      await deleteObjectiveType(id);
      loadTypes();
      notifyChanged();
    } catch (err) {
      setError('Erreur lors de la suppression');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Gérer les types d'objectifs</h2>
          <button onClick={onClose} className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">
              {editingId ? 'Modifier le type' : 'Ajouter un nouveau type'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Clé (key)</label>
                <input type="text" value={form.key} onChange={(e) => setForm({...form, key: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" placeholder="ex: visits" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Nom</label>
                <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" placeholder="ex: Visites" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Icône</label>
                <select value={form.icon} onChange={(e) => setForm({...form, icon: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400">
                  {ICON_OPTIONS.map(ico => <option key={ico} value={ico}>{ico}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Couleur</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.color} onChange={(e) => setForm({...form, color: e.target.value})}
                    className="w-10 h-9 rounded-lg border border-gray-200 cursor-pointer" />
                  <input type="text" value={form.color} onChange={(e) => setForm({...form, color: e.target.value})}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Unité</label>
                <input type="text" value={form.unit} onChange={(e) => setForm({...form, unit: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" placeholder="ex: MAD, Clients, %" />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              {editingId && (
                <button onClick={resetForm} className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100">
                  Annuler
                </button>
              )}
              <button onClick={handleSave} className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-xs font-semibold hover:shadow-md">
                {editingId ? 'Mettre à jour' : 'Ajouter'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {loading ? (
              <p className="text-sm text-gray-400 text-center py-4">Chargement...</p>
            ) : types.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Aucun type d'objectif</p>
            ) : (
              types.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: t.color + '1F' }}>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{t.name}</p>
                      <p className="text-xs text-gray-400">{t.key} · {t.unit || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleEdit(t)} className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
