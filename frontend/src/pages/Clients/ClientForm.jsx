import { useEffect, useState } from "react";
import api from "../../services/api";
import { useSettings } from "../../context/SettingsContext";
import {
  UserPlus,
  Building2,
  MapPin,
  Mail,
  Phone,
  Tag,
  Flag,
  User,
  CheckCircle,
  AlertCircle,
  FileText,
  StickyNote
} from "lucide-react";

export default function ClientForm({ client, onCancel, onSuccess, onSubmit, loading: externalLoading }) {
  const { t } = useSettings();
  const [form, setForm] = useState({
    name: "",
    city: "",
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    category_id: "",
    status: "in_progress",
    priority: "medium",
    notes: "",
  });

  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(externalLoading || false);
  const [success, setSuccess] = useState(false);

  const isEditing = !!client;

  useEffect(() => {
    api.get("/categories")
      .then(res => setCategories(res.data.data || res.data))
      .catch(err => console.error("Erreur chargement catégories:", err));

    if (isEditing && client) {
      setForm({
        name: client.name || "",
        city: client.city || "",
        contact_name: client.contact_name || "",
        contact_email: client.contact_email || "",
        contact_phone: client.contact_phone || "",
        category_id: client.category_id || client.category?.id || "",
        status: client.status || "in_progress",
        priority: client.priority || "medium",
        notes: client.notes || "",
      });
    }
  }, [isEditing, client]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.startsWith("212")) value = "+" + value;
    else if (value.startsWith("0")) value = "+212" + value.slice(1);
    setForm({ ...form, contact_phone: value });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = t('lead_form.name_required');
    if (form.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email)) {
      newErrors.contact_email = t('lead_form.invalid_email');
    }
    if (form.contact_phone) {
      const cleanPhone = form.contact_phone.replace(/\s+/g, "");
      if (!/^(?:\+212|0)([5-7]\d{8})$/.test(cleanPhone)) {
        newErrors.contact_phone = t('lead_form.invalid_phone');
      }
    }
    if (!form.status) {
      newErrors.status = t('validation.required');
    }
    if (!form.priority) {
      newErrors.priority = t('validation.required');
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const dataToSend = Object.fromEntries(
        Object.entries(form).filter(([key, value]) => value !== "" || key === "name")
      );
      if (isEditing && client?.id) {
        await api.put(`/clients/${client.id}`, dataToSend);
      } else {
        await api.post("/clients", dataToSend);
      }
      setSuccess(true);
      setTimeout(() => {
        if (onSubmit) onSubmit();
        else {
          onSuccess?.();
          onCancel?.();
        }
      }, 1500);
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const apiErrors = {};
        Object.keys(err.response.data.errors).forEach(key => {
          apiErrors[key] = err.response.data.errors[key][0];
        });
        setErrors(apiErrors);
      } else {
        setErrors({ submit: isEditing ? t('lead_form.edit_error') : t('lead_form.create_error') });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden dark:bg-slate-900">
        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200 dark:from-slate-800 dark:to-slate-800/80 dark:border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <UserPlus className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {isEditing ? t('clients.edit_title') : t('clients.new_client')}
              </h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {isEditing ? t('clients.edit_subtitle') : t('clients.new_subtitle')}
              </p>
            </div>
          </div>
          <button onClick={onCancel} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition text-gray-600 dark:text-slate-400 dark:hover:bg-slate-700">
            ✕
          </button>
        </div>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn dark:bg-green-900/20 dark:border-green-700">
            <CheckCircle className="text-green-500" size={20} />
            <span className="text-green-700 font-medium dark:text-green-400">
              {isEditing ? t('lead_form.edit_success') : t('lead_form.create_success')}
            </span>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {errors.submit && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3 dark:bg-red-900/20 dark:border-red-700">
            <AlertCircle className="text-red-500" size={20} />
            <span className="text-red-700 dark:text-red-400">{errors.submit}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* SECTION 1 - INFORMATIONS GÉNÉRALES */}
          <div className="p-4 rounded-lg border border-gray-200 bg-white dark:bg-slate-800/40 dark:border-slate-700/50">
            <h3 className="flex items-center gap-2 text-blue-700 font-bold mb-4 dark:text-blue-400">
              <Building2 size={20} />
              {t('lead_form.general_section')}
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">
                  {t('lead_form.company_name')} <span className="text-red-500">*</span>
                </label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                  errors.name ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                } ${errors.name ? "dark:border-red-500 dark:bg-red-900/20" : "dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500"}`}>
                  <Building2 className="text-indigo-500 flex-shrink-0" size={18} />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={t('lead_form.company_placeholder')}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  />
                </div>
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">{t('lead_form.city_label')}</label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500">
                  <MapPin className="text-indigo-500 flex-shrink-0" size={18} />
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder={t('lead_form.city_placeholder')}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2 - CONTACT */}
          <div className="p-4 rounded-lg border border-green-100 bg-white dark:bg-slate-800/40 dark:border-green-900/30">
            <h3 className="flex items-center gap-2 text-green-700 font-bold mb-4 dark:text-green-400">
              <Mail size={20} />
              {t('lead_form.contact_section')}
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">{t('lead_form.contact_name')}</label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500">
                  <User className="text-green-500 flex-shrink-0" size={18} />
                  <input
                    name="contact_name"
                    value={form.contact_name}
                    onChange={handleChange}
                    placeholder={t('lead_form.contact_placeholder')}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">{t('lead_form.email_label')}</label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                  errors.contact_email ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                } ${errors.contact_email ? "dark:border-red-500 dark:bg-red-900/20" : "dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500"}`}>
                  <Mail className="text-red-400 flex-shrink-0" size={18} />
                  <input
                    name="contact_email"
                    type="email"
                    value={form.contact_email}
                    onChange={handleChange}
                    placeholder={t('lead_form.email_placeholder')}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  />
                </div>
                {errors.contact_email && <p className="text-red-500 text-xs mt-1">{errors.contact_email}</p>}
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">{t('lead_form.phone_label')}</label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
                  errors.contact_phone ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-indigo-300"
                } ${errors.contact_phone ? "dark:border-red-500 dark:bg-red-900/20" : "dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500"}`}>
                  <Phone className="text-purple-500 flex-shrink-0" size={18} />
                  <input
                    name="contact_phone"
                    value={form.contact_phone}
                    onChange={handlePhoneChange}
                    placeholder={t('lead_form.phone_placeholder')}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  />
                </div>
                {errors.contact_phone && <p className="text-red-500 text-xs mt-1">{errors.contact_phone}</p>}
              </div>
            </div>
          </div>

          {/* SECTION 3 - STATUT ET CATÉGORIE */}
          <div className="p-4 rounded-lg border border-purple-100 bg-white dark:bg-slate-800/40 dark:border-purple-900/30">
            <h3 className="flex items-center gap-2 text-purple-700 font-bold mb-4 dark:text-purple-400">
              <Tag size={20} />
              {t('lead_form.status_label')}, {t('lead_form.priority_label')} {t('common.and')} {t('lead_form.category_label')}
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">{t('lead_form.status_label')} <span className="text-red-500">*</span></label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500">
                  <Tag className="text-blue-500 flex-shrink-0" size={18} />
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  >
                    <option value="in_progress">{t('clients.in_progress_status')}</option>
                    <option value="converted">{t('clients.converted_status')}</option>
                  </select>
                </div>
                {errors.status && <p className="text-red-500 text-xs mt-1">{errors.status}</p>}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">{t('lead_form.priority_label')} <span className="text-red-500">*</span></label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500">
                  <Flag className="text-red-500 flex-shrink-0" size={18} />
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  >
                    <option value="low">{t('priority.low')}</option>
                    <option value="medium">{t('priority.medium')}</option>
                    <option value="high">{t('priority.high')}</option>
                  </select>
                </div>
                {errors.priority && <p className="text-red-500 text-xs mt-1">{errors.priority}</p>}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block dark:text-slate-300">{t('lead_form.category_label')}</label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 hover:border-indigo-300 transition bg-white dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-indigo-500">
                  <Tag className="text-green-500 flex-shrink-0" size={18} />
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    className="w-full bg-transparent outline-none text-gray-700 dark:text-slate-200"
                  >
                    <option value="">{t('lead_form.select_category')}</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 4 - NOTES */}
          <div className="p-4 rounded-lg border border-amber-100 bg-white dark:bg-slate-800/40 dark:border-amber-900/30">
            <h3 className="flex items-center gap-2 text-amber-700 font-bold mb-4 dark:text-amber-400">
              <StickyNote size={18} />
              {t('common.notes')}
              <span className="text-xs font-normal text-gray-400 ml-2 dark:text-slate-500">({t('common.optional')})</span>
            </h3>
            <div>
              <div className={`flex items-start gap-2 px-3 py-2 rounded-lg border-2 transition ${
                errors.notes ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-amber-300"
              } ${errors.notes ? "dark:border-red-500 dark:bg-red-900/20" : "dark:border-slate-700/50 dark:bg-slate-800 dark:hover:border-amber-500"}`}>
                <FileText className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder={t('clients.notes_placeholder')}
                  rows="4"
                  className="w-full bg-transparent outline-none text-gray-700 resize-none dark:text-slate-200"
                />
              </div>
              <p className="text-xs text-gray-400 mt-2 flex items-center gap-1 dark:text-slate-500">
                <StickyNote size={12} />
                {t('clients.notes_hint')}
              </p>
            </div>
          </div>

          {/* BUTTONS */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700/50">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-5 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700/50"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {isEditing ? t('lead_form.saving_edit') : t('lead_form.saving_new')}
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  {isEditing ? t('common.edit') : t('common.save')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
