import { useState, useEffect } from 'react';
import { createSubscription, updateSubscription } from '../../services/subscriptionService';
import { UserPlus, Package, Calendar, Tag, CheckCircle, AlertCircle, Clock, Building2, CreditCard } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

const STATUS_OPTIONS = [
  { value: 'active', labelKey: 'subscriptions.active', color: 'green', icon: '🟢' },
  { value: 'expired', labelKey: 'subscriptions.expired', color: 'red', icon: '🔴' },
  { value: 'cancelled', labelKey: 'subscriptions.cancelled', color: 'gray', icon: '⚫' },
  { value: 'pending', labelKey: 'subscriptions.pending_status', color: 'yellow', icon: '🟡' },
];

const formatDateForInput = (value) => {
  if (!value) return '';
  try {
    return new Date(value).toISOString().split('T')[0];
  } catch {
    return '';
  }
};

const getDefaultEndDate = () => {
  const date = new Date();
  date.setMonth(date.getMonth() + 1);
  return date.toISOString().split('T')[0];
};

export default function SubscriptionModal({ subscription, clients, products, onClose, onSaved }) {
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const isEditing = Boolean(subscription);
  const [form, setForm] = useState({
    client_id: '',
    product_id: '',
    type: 'monthly',
    status: 'active',
    start_date: new Date().toISOString().split('T')[0],
    end_date: getDefaultEndDate(),
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (subscription) {
      setForm({
        client_id: subscription.client_id || '',
        product_id: subscription.product_id || '',
        type: subscription.type || 'monthly',
        status: subscription.status || 'active',
        start_date: formatDateForInput(subscription.start_date),
        end_date: formatDateForInput(subscription.end_date),
      });
    }
  }, [subscription]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleTypeChange = (value) => {
    const start = form.start_date ? new Date(form.start_date) : new Date();
    const end = new Date(start);
    if (value === 'monthly') {
      end.setMonth(end.getMonth() + 1);
    } else {
      end.setFullYear(end.getFullYear() + 1);
    }
    setForm((prev) => ({ ...prev, type: value, end_date: end.toISOString().split('T')[0] }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.client_id) newErrors.client_id = t('subscriptions.client_required');
    if (!form.product_id) newErrors.product_id = t('subscriptions.product_required');
    if (!form.start_date) newErrors.start_date = t('subscriptions.start_date_required');
    if (!form.end_date) newErrors.end_date = t('subscriptions.end_date_required');
    if (form.start_date && form.end_date && new Date(form.end_date) <= new Date(form.start_date)) {
      newErrors.end_date = t('subscriptions.end_date_after_start');
    }
    return newErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        start_date: `${form.start_date}T00:00:00`,
        end_date: `${form.end_date}T00:00:00`,
      };
      if (isEditing) {
        await updateSubscription(subscription.id, payload);
      } else {
        await createSubscription(payload);
      }
      setSuccess(true);
      setTimeout(() => {
        if (onSaved) onSaved();
        onClose();
      }, 1500);
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || t('subscriptions.save_error') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden">

        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <CreditCard className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEditing ? t('subscriptions.edit_title') : t('subscriptions.new_title')}
              </h2>
              <p className="text-xs text-gray-500">
                {isEditing ? t('subscriptions.edit_subtitle') : t('subscriptions.new_subtitle')}
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition text-gray-600"
          >
            ✕
          </button>
        </div>

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn">
            <CheckCircle className="text-green-500" size={20} />
            <span className="text-green-700 font-medium">
              {isEditing ? t('subscriptions.updated_success') : t('subscriptions.created_success')} ✓
            </span>
          </div>
        )}

        {errors.submit && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3">
            <AlertCircle className="text-red-500" size={20} />
            <span className="text-red-700">{errors.submit}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

          <div className="p-4 rounded-lg border border-gray-200">
            <h3 className="flex items-center gap-2 text-blue-700 font-bold mb-4">
              <Building2 size={20} />
              {t('subscriptions.general_info')}
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('common.client')} <span className="text-red-500">*</span>
                </label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                  errors.client_id ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                }`}>
                  <UserPlus className="text-indigo-500 flex-shrink-0" size={18} />
                  <select 
                    value={form.client_id} 
                    onChange={(e) => handleChange('client_id', e.target.value)}
                    className="w-full bg-transparent outline-none text-gray-700"
                  >
                    <option value="">{t('subscriptions.select_client')}</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>
                {errors.client_id && <p className="text-red-500 text-xs mt-1">{errors.client_id}</p>}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('common.product')} <span className="text-red-500">*</span>
                </label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                  errors.product_id ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                }`}>
                  <Package className="text-indigo-500 flex-shrink-0" size={18} />
                  <select 
                    value={form.product_id} 
                    onChange={(e) => handleChange('product_id', e.target.value)}
                    className="w-full bg-transparent outline-none text-gray-700"
                  >
                    <option value="">{t('subscriptions.select_product')}</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} — {formatCurrency(product.price)}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.product_id && <p className="text-red-500 text-xs mt-1">{errors.product_id}</p>}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-green-100">
            <h3 className="flex items-center gap-2 text-green-700 font-bold mb-4">
              <Calendar size={20} />
              {t('subscriptions.period_and_status')}
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('subscriptions.type_label')} <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white">
                  <Calendar className="text-green-500 flex-shrink-0" size={18} />
                  <select 
                    value={form.type} 
                    onChange={(e) => handleTypeChange(e.target.value)}
                    className="w-full bg-transparent outline-none text-gray-700"
                  >
                    <option value="monthly">📅 {t('subscriptions.monthly')}</option>
                    <option value="yearly">📆 {t('subscriptions.yearly')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('common.status')} <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white">
                  <Tag className="text-purple-500 flex-shrink-0" size={18} />
                  <select 
                    value={form.status} 
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full bg-transparent outline-none text-gray-700"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {t(option.labelKey)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-purple-100">
            <h3 className="flex items-center gap-2 text-purple-700 font-bold mb-4">
              <Clock size={20} />
              {t('subscriptions.period_label')}
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('subscriptions.start_date')} <span className="text-red-500">*</span>
                </label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                  errors.start_date ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                }`}>
                  <Calendar className="text-blue-500 flex-shrink-0" size={18} />
                  <input 
                    type="date" 
                    value={form.start_date} 
                    onChange={(e) => handleChange('start_date', e.target.value)}
                    className="w-full bg-transparent outline-none text-gray-700"
                  />
                </div>
                {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date}</p>}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('subscriptions.end_date')} <span className="text-red-500">*</span>
                </label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                  errors.end_date ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                }`}>
                  <Calendar className="text-red-500 flex-shrink-0" size={18} />
                  <input 
                    type="date" 
                    value={form.end_date} 
                    onChange={(e) => handleChange('end_date', e.target.value)}
                    className="w-full bg-transparent outline-none text-gray-700"
                  />
                </div>
                {errors.end_date && <p className="text-red-500 text-xs mt-1">{errors.end_date}</p>}
              </div>
            </div>

            <div className="mt-4 bg-indigo-50 rounded-lg p-3">
              <p className="text-xs text-indigo-700 flex items-center gap-2">
                <span className="font-bold">ℹ️</span>
                {t('subscriptions.end_date_info')}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
            >
              {t('common.cancel')}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {isEditing ? t('common.saving') + '...' : t('common.saving') + '...'}
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  {isEditing ? t('common.edit') : t('common.create')}
                </>
              )}
            </button>
          </div>

        </form>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
