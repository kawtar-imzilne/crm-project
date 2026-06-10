import { AlertTriangle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, objectiveTitle, loading }) {
  const { t } = useSettings();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="glass-card rounded-2xl shadow-2xl max-w-md w-full border border-white/20 animate-slideUp">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">{t('objectives.confirm_delete')}</h2>
          </div>
        </div>
        <div className="p-6">
          <p className="text-gray-600">
            {t('objectives.confirm_delete_msg')} <span className="font-semibold text-gray-900">"{objectiveTitle}"</span> ?
          </p>
          <p className="text-sm text-gray-400 mt-2">{t('objectives.delete_warning')}</p>
          
          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 text-sm font-semibold hover:bg-gray-50/50"
            >
              {t('objectives.cancel')}
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg disabled:opacity-50"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : t('objectives.delete')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
