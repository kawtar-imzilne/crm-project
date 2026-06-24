import { useEffect, useState } from "react";
import api from "../services/api";
import { useSettings } from "../context/SettingsContext";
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
  X,
  DollarSign,
  Briefcase,
  Star,
  Users,
  Layers
} from "lucide-react";

export default function AddLead({ lead, onCancel, onSuccess, onSubmit, loading: externalLoading }) {
  const { t } = useSettings();
  const [form, setForm] = useState({
    name: "",
    city: "",
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    status: "new",
    priority: "medium",
    category_id: "",
    source_id: "",
    assigned_to: "",
    potential_value: "",
  });

  const [categories, setCategories] = useState([]);
  const [sources, setSources] = useState([]);
  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(externalLoading || false);
  const [success, setSuccess] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [activeSection, setActiveSection] = useState("general");
  const [showLostConfirm, setShowLostConfirm] = useState(false);
  const [lostReasonInput, setLostReasonInput] = useState('');

  const isEditing = !!lead;

  useEffect(() => {
    api.get("/categories")
      .then(res => setCategories(res.data.data || res.data))
      .catch(err => console.error("Erreur chargement catégories:", err));

    api.get("/sources")
      .then(res => setSources(res.data.data || res.data))
      .catch(err => console.error("Erreur chargement sources:", err));

    setLoadingUsers(true);
    api.get("/users")
      .then(res => {
        const usersData = res.data.data || res.data;
        setUsers(usersData);
      })
      .catch(err => {
        console.error("Erreur chargement utilisateurs:", err);
        setErrors({ submit: "Erreur lors du chargement des utilisateurs" });
      })
      .finally(() => setLoadingUsers(false));

    if (isEditing && lead) {
      setForm({
        name: lead.name || "",
        city: lead.city || "",
        contact_name: lead.contact_name || "",
        contact_email: lead.contact_email || "",
        contact_phone: lead.contact_phone || "",
        status: lead.status || "new",
        priority: lead.priority || "medium",
        category_id: lead.category_id || lead.category?.id || "",
        source_id: lead.source_id || lead.source?.id || "",
        // Version corrigée avec sécurité
        assigned_to: lead?.assigned_to?.id || lead?.assignedTo?.id || lead?.assigned_to || "", potential_value: lead.potential_value || "",
      });
    }
  }, [isEditing, lead]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.startsWith("212")) {
      value = "+" + value;
    }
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
    return newErrors;
  };

  const doSubmit = async (lostReason = '') => {
    setLoading(true);
    try {
      const dataToSend = Object.fromEntries(
        Object.entries(form).filter(([key, value]) =>
          value !== "" || ["name", "priority", "status"].includes(key)
        )
      );

      if (typeof dataToSend.assigned_to === "object") {
        dataToSend.assigned_to = dataToSend.assigned_to?.id || "";
      }

      if (form.status === 'lost' && lostReason) {
        dataToSend.lost_reason = lostReason;
      }

      if (isEditing && lead?.id) {
        await api.put(`/leads/${lead.id}`, dataToSend);
      } else {
        await api.post("/leads", dataToSend);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (form.status === 'lost') {
      setShowLostConfirm(true);
      setLostReasonInput(lead?.lost_reason || '');
      return;
    }

    doSubmit();
  };

  const sections = [
    { id: "general", label: t('lead_form.general_section'), icon: Building2 },
    { id: "contact", label: t('lead_form.contact_section'), icon: Users },
    { id: "details", label: t('lead_form.details_section'), icon: Layers }
  ];

  const getStatusBadge = (status) => {
    const badges = {
      new: { label: t('status.new'), color: "bg-slate-100 text-slate-700 border-slate-200" },
      contacted: { label: t('status.contacted'), color: "bg-blue-100 text-blue-700 border-blue-200" },
      negotiation: { label: t('status.negotiation'), color: "bg-amber-100 text-amber-700 border-amber-200" },
      converted: { label: t('status.converted'), color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
      lost: { label: t('status.lost'), color: "bg-rose-100 text-rose-700 border-rose-200" }
    };
    return badges[status] || badges.new;
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: { label: t('priority.low'), color: "bg-slate-100 text-slate-600 border-slate-200" },
      medium: { label: t('priority.medium'), color: "bg-amber-100 text-amber-700 border-amber-200" },
      high: { label: t('priority.high'), color: "bg-rose-100 text-rose-700 border-rose-200" }
    };
    return badges[priority] || badges.medium;
  };

  const statusBadge = getStatusBadge(form.status);
  const priorityBadge = getPriorityBadge(form.priority);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in zoom-in duration-200">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all">

        {/* HEADER - Professional Dark Gradient */}
        <div className="relative bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 px-8 py-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -ml-24 -mb-24" />

          <div className="relative flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <UserPlus className="text-white" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {isEditing ? t('lead_form.edit_title') : t('lead_form.new_title')}
                </h2>
                <p className="text-slate-300 text-sm mt-0.5">
                  {isEditing ? t('lead_form.edit_subtitle') : t('lead_form.new_subtitle')}
                </p>
              </div>
            </div>

            <button
              onClick={onCancel}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-all text-slate-300 hover:text-white backdrop-blur-sm"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs - Professional */}
        <div className="flex gap-2 px-8 pt-5 bg-white border-b border-slate-100">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-lg transition-all ${isActive
                    ? "text-slate-800 border-b-2 border-slate-800 bg-slate-50"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                  }`}
              >
                <Icon size={16} className={isActive ? "text-slate-700" : "text-slate-400"} />
                {section.label}
              </button>
            );
          })}
        </div>

        {/* Success Message */}
        {success && (
          <div className="mx-6 mt-4 bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-lg animate-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                <CheckCircle className="text-white" size={16} />
              </div>
              <div>
                <p className="text-emerald-800 font-medium">
                  {isEditing ? t('lead_form.edit_success') : t('lead_form.create_success')}
                </p>
                <p className="text-emerald-600 text-sm">{t('lead_form.redirecting')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {errors.submit && (
          <div className="mx-6 mt-4 bg-rose-50 border-l-4 border-rose-500 p-4 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-rose-500" size={20} />
              <p className="text-rose-700">{errors.submit}</p>
            </div>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="max-h-[60vh] overflow-y-auto custom-scrollbar">
          <div className="p-8 space-y-8">

            {/* SECTION 1 - INFORMATIONS GÉNÉRALES */}
            {activeSection === "general" && (
              <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
                <div className="bg-slate-50/50 p-6 rounded-xl border border-slate-200">
                  <h3 className="flex items-center gap-2 text-slate-800 font-semibold mb-5 text-base">
                    <Building2 size={18} className="text-slate-600" />
                    {t('lead_form.general_section')}
                  </h3>

                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">
                        {t('lead_form.company_name')} <span className="text-rose-500">*</span>
                      </label>
                      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border transition-all duration-200 focus-within:ring-2 focus-within:ring-slate-200 ${errors.name ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white focus-within:border-slate-300"
                        }`}>
                        <Building2 className="text-slate-400 flex-shrink-0" size={18} />
                        <input
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder={t('lead_form.company_placeholder')}
                          className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                        />
                      </div>
                      {errors.name && <p className="text-rose-500 text-xs mt-1.5">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.city_label')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <MapPin className="text-slate-400 flex-shrink-0" size={18} />
                        <input
                          name="city"
                          value={form.city}
                          onChange={handleChange}
                          placeholder={t('lead_form.city_placeholder')}
                          className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2 - INFORMATIONS DE CONTACT */}
            {activeSection === "contact" && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <div className="bg-slate-50/50 p-6 rounded-xl border border-slate-200">
                  <h3 className="flex items-center gap-2 text-slate-800 font-semibold mb-5 text-base">
                    <Users size={18} className="text-slate-600" />
                    {t('lead_form.contact_section')}
                  </h3>

                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.contact_name')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <User className="text-slate-400 flex-shrink-0" size={18} />
                        <input
                          name="contact_name"
                          value={form.contact_name}
                          onChange={handleChange}
                          placeholder={t('lead_form.contact_placeholder')}
                          className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.email_label')}</label>
                      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border transition-all duration-200 focus-within:ring-2 focus-within:ring-slate-200 ${errors.contact_email ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white focus-within:border-slate-300"
                        }`}>
                        <Mail className="text-slate-400 flex-shrink-0" size={18} />
                        <input
                          name="contact_email"
                          type="email"
                          value={form.contact_email}
                          onChange={handleChange}
                          placeholder={t('lead_form.email_placeholder')}
                          className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                        />
                      </div>
                      {errors.contact_email && <p className="text-rose-500 text-xs mt-1.5">{errors.contact_email}</p>}
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.phone_label')}</label>
                      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border transition-all duration-200 focus-within:ring-2 focus-within:ring-slate-200 ${errors.contact_phone ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white focus-within:border-slate-300"
                        }`}>
                        <Phone className="text-slate-400 flex-shrink-0" size={18} />
                        <input
                          name="contact_phone"
                          value={form.contact_phone}
                          onChange={handlePhoneChange}
                          placeholder={t('lead_form.phone_placeholder')}
                          className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                        />
                      </div>
                      {errors.contact_phone && <p className="text-rose-500 text-xs mt-1.5">{errors.contact_phone}</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3 - DÉTAILS ET ASSIGNATION */}
            {activeSection === "details" && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                <div className="bg-slate-50/50 p-6 rounded-xl border border-slate-200">
                  <h3 className="flex items-center gap-2 text-slate-800 font-semibold mb-5 text-base">
                    <Layers size={18} className="text-slate-600" />
                    {t('lead_form.details_section')}
                  </h3>

                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.priority_label')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <Flag className="text-slate-400 flex-shrink-0" size={18} />
                        <select
                          name="priority"
                          value={form.priority}
                          onChange={handleChange}
                          className="w-full bg-transparent outline-none text-slate-700 text-sm"
                        >
                          <option value="low">{t('priority.low')}</option>
                          <option value="medium">{t('priority.medium')}</option>
                          <option value="high">{t('priority.high')}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.status_label')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <Tag className="text-slate-400 flex-shrink-0" size={18} />
                        <select
                          name="status"
                          value={form.status}
                          onChange={handleChange}
                          className="w-full bg-transparent outline-none text-slate-700 text-sm"
                        >
                          <option value="new">{t('lead_form.status_new')}</option>
                          <option value="contacted">{t('lead_form.status_contacted')}</option>
                          <option value="negotiation">{t('lead_form.status_negotiation')}</option>
                          <option value="converted">{t('lead_form.status_converted')}</option>
                          <option value="lost">{t('lead_form.status_lost')}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.category_label')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <Briefcase className="text-slate-400 flex-shrink-0" size={18} />
                        <select
                          name="category_id"
                          value={form.category_id}
                          onChange={handleChange}
                          className="w-full bg-transparent outline-none text-slate-700 text-sm"
                        >
                          <option value="">{t('lead_form.select_category')}</option>
                          {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.source_label')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <Star className="text-slate-400 flex-shrink-0" size={18} />
                        <select
                          name="source_id"
                          value={form.source_id}
                          onChange={handleChange}
                          className="w-full bg-transparent outline-none text-slate-700 text-sm"
                        >
                          <option value="">{t('lead_form.select_source')}</option>
                          {sources.map(src => (
                            <option key={src.id} value={src.id}>{src.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.assigned_to_label')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <User className="text-slate-400 flex-shrink-0" size={18} />
                        <select
                          name="assigned_to"
                          value={form.assigned_to}
                          onChange={handleChange}
                          className="w-full bg-transparent outline-none text-slate-700 text-sm"
                        >
                          <option value="">{t('lead_form.select_user')}</option>
                          {loadingUsers ? (
                            <option disabled>{t('lead_form.loading_users')}</option>
                          ) : users.length === 0 ? (
                            <option disabled>{t('lead_form.no_users')}</option>
                          ) : (
                            users.map(user => (
                              <option key={user.id} value={user.id}>{user.name}</option>
                            ))
                          )}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-700 mb-2 block">{t('lead_form.potential_value_label')}</label>
                      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-slate-200 transition-all duration-200">
                        <span className="text-slate-500 font-medium text-sm">{t('common.mad')}</span>
                        <input
                          name="potential_value"
                          type="number"
                          min="0"
                          step="0.01"
                          value={form.potential_value}
                          onChange={handleChange}
                          placeholder="Ex: 15000"
                          className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Preview Badges - Professional */}
                  <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap gap-3">
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border ${statusBadge.color}`}>
                      <Tag size={12} />
                      Statut: {statusBadge.label}
                    </div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border ${priorityBadge.color}`}>
                      <Flag size={12} />
                      Priorité: {priorityBadge.label}
                    </div>
                    {form.potential_value && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        <DollarSign size={12} />
                        Valeur: {parseInt(form.potential_value).toLocaleString()} MAD
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* BUTTONS - Professional */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="px-6 py-2.5 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition-all disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    {isEditing ? "Modification..." : "Enregistrement..."}
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} />
                    {isEditing ? "Mettre à jour" : "Ajouter le lead"}
                  </>
                )}
              </button>
            </div>

          </div>
        </form>

        {/* Lost Reason Confirmation Modal */}
        {showLostConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => { setShowLostConfirm(false); }}>
            <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Raison de la perte</h3>
                  <button onClick={() => setShowLostConfirm(false)} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
                    <X size={20} className="text-gray-500" />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Veuillez saisir la raison pour laquelle ce lead est marqué comme perdu.
                </p>
                <textarea
                  value={lostReasonInput}
                  onChange={(e) => setLostReasonInput(e.target.value)}
                  placeholder="Saisissez la raison de la perte..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
                  autoFocus
                />
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowLostConfirm(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => { setShowLostConfirm(false); doSubmit(lostReasonInput); }}
                    className="px-5 py-2 text-sm font-medium bg-gradient-to-r from-rose-500 to-red-500 text-white rounded-lg hover:from-rose-600 hover:to-red-600 transition-all shadow-sm"
                  >
                    Confirmer la perte
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}