// src/pages/Tickets/TicketForm.jsx
import { useEffect, useState } from "react";
import api from "../../services/api";
import { Ticket, Building2, Flag, X, CheckCircle, AlertCircle, Phone, Mail, UserCircle2, ChevronDown } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import { useAuth } from "../../hooks/useAuth";

export default function TicketForm({ ticket, onCancel, onSuccess }) {
  const { t } = useSettings();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'sales';
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    client_id: "",
    subject: "",
    description: "",
    priority: "medium",
    category_id: "",
    category: "",
    source: "manual",
    due_at: "",
    assigned_agent_id: "",
  });
  const [clients, setClients] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isEditing = !!ticket;

  useEffect(() => {
    // Charger clients
    api.get("/clients").then(res => {
      setClients(res.data.data || res.data || []);
    }).catch(err => console.error(err));

    api.get("/ticket-categories").then(res => {
      setCategories(res.data.data || res.data || []);
    }).catch(() => {});

    // Charger utilisateurs pour le champ "Assigné à"
    api.get("/users").then(res => {
      setUsers(res.data.data || res.data || []);
    }).catch(() => {});

    if (isEditing && ticket) {
      setForm({
        client_id: ticket.client_id || "",
        subject: ticket.subject || "",
        description: ticket.description || "",
        priority: ticket.priority || "medium",
        category_id: ticket.category_id || "",
        category: ticket.category || "",
        source: ticket.source || "manual",
        due_at: ticket.due_at ? ticket.due_at.slice(0, 16) : "",
        assigned_agent_id: ticket.assigned_agent_id || "",
      });
      // Charger infos client
      if (ticket.client_id) {
        api.get(`/clients/${ticket.client_id}`).then(res => {
          setSelectedClient(res.data);
        }).catch(() => {});
      }
    }
  }, [isEditing, ticket]);

  const handleClientChange = async (clientId) => {
    setForm({ ...form, client_id: clientId });
    if (clientId) {
      try {
        const res = await api.get(`/clients/${clientId}`);
        setSelectedClient(res.data);
      } catch (e) {}
    } else {
      setSelectedClient(null);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.client_id) newErrors.client_id = t('tickets.client_required');
    if (!form.subject.trim()) newErrors.subject = t('tickets.subject_required');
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
      if (isEditing) {
        await api.put(`/tickets/${ticket.id}`, form);
        if (attachments.length > 0) {
          const formData = new FormData();
          attachments.forEach((file) => formData.append('attachments[]', file));
          await api.post(`/tickets/${ticket.id}/attachments`, formData);
        }
      } else {
        if (attachments.length > 0) {
          const formData = new FormData();
          Object.entries(form).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
              formData.append(key, value);
            }
          });
          attachments.forEach((file) => formData.append('attachments[]', file));
          await api.post("/tickets", formData);
        } else {
          await api.post("/tickets", form);
        }
      }
      setAttachments([]);
      onSuccess();
    } catch (err) {
      console.error(err);
      setErrors({ submit: err.response?.data?.message || t('tickets.create_error') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {isEditing ? t('tickets.edit') : t('tickets.new')}
                </h2>
                <p className="text-blue-100 text-sm">
                  {isEditing ? t('tickets.edit_info') : t('tickets.create_info')}
                </p>
              </div>
            </div>
            <button onClick={onCancel} className="p-2 rounded-lg hover:bg-white/20 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Client selection */}
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">
              {t('common.client')} <span className="text-red-500">*</span>
            </label>
            <select
              value={form.client_id}
              onChange={(e) => handleClientChange(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border-2 outline-none ${errors.client_id ? "border-red-400 bg-red-50 dark:bg-red-900/30" : "border-gray-200 dark:border-slate-700/50 focus:border-blue-400 dark:bg-slate-800 dark:text-slate-200"}`}
            >
              <option value="">{t('tickets.select_client')}</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>{client.name} - {client.contact_email}</option>
              ))}
            </select>
            {errors.client_id && <p className="text-red-500 text-xs mt-1">{errors.client_id}</p>}
            
            {/* Infos client */}
            {selectedClient && (
              <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex gap-4 text-sm dark:text-slate-300">
                <div className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500"/> {selectedClient.contact_email}</div>
                <div className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500"/> {selectedClient.contact_phone || '-'}</div>
              </div>
            )}
          </div>

          {/* Subject */}
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">{t('tickets.subject')} *</label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm({...form, subject: e.target.value})}
              className={`w-full px-3 py-2.5 rounded-xl border-2 outline-none ${errors.subject ? "border-red-400 bg-red-50 dark:bg-red-900/30" : "border-gray-200 dark:border-slate-700/50 focus:border-blue-400 dark:bg-slate-800 dark:text-slate-200"}`}
              placeholder={t('tickets.subject_placeholder')}
            />
            {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">{t('tickets.description')}</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({...form, description: e.target.value})}
              rows={4}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700/50 focus:border-blue-400 outline-none resize-none dark:bg-slate-800 dark:text-slate-200"
              placeholder={t('tickets.description_placeholder')}
            />
          </div>

         <div>
  <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">
    {t('tickets.attachments')}
  </label>

  <div className="border-2 border-dashed border-gray-300 dark:border-slate-700/50 hover:border-blue-400 transition rounded-2xl p-6 bg-slate-50 dark:bg-slate-800/50">
    <input
      type="file"
      multiple
      id="attachments"
      onChange={(e) => setAttachments(Array.from(e.target.files || []))}
      className="hidden"
    />

    <label
      htmlFor="attachments"
      className="flex flex-col items-center justify-center cursor-pointer"
    >
      <svg
        className="w-10 h-10 text-blue-500 mb-3"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
          d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
        />
      </svg>

      <p className="text-sm font-medium text-gray-700 dark:text-slate-300">
        {t('common.click_to_upload')}
      </p>

      <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
        {t('common.allowed_file_types')}
      </p>
    </label>
  </div>

  {attachments.length > 0 && (
    <div className="mt-3 space-y-2">
      {attachments.map((file, index) => (
        <div
          key={index}
          className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800/50 rounded-xl px-3 py-2"
        >
          <div className="flex items-center gap-2">
            <span className="text-blue-600">📎</span>
            <span className="text-sm text-gray-700 dark:text-slate-300">
              {file.name}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setAttachments(
                attachments.filter((_, i) => i !== index)
              )
            }
            className="text-red-500 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )}
</div>

          {/* Priority & Category */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">{t('common.priority')}</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({...form, priority: e.target.value})}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700/50 focus:border-blue-400 outline-none dark:bg-slate-800 dark:text-slate-300"
              >
                <option value="low">{t('priority.low')}</option>
                <option value="medium">{t('priority.medium')}</option>
                <option value="high">{t('priority.high')}</option>
                <option value="urgent">{t('priority.urgent')}</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">{t('common.category')}</label>
              <select
                value={form.category_id}
                onChange={(e) => {
                  const category = categories.find((item) => String(item.id) === e.target.value);
                  setForm({ ...form, category_id: e.target.value, category: category?.name || '' });
                }}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700/50 focus:border-blue-400 outline-none dark:bg-slate-800 dark:text-slate-300"
              >
                <option value="">{t('tickets.select_category')}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">{t('common.source')}</label>
              <select
                value={form.source}
                onChange={(e) => setForm({...form, source: e.target.value})}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700/50 focus:border-blue-400 outline-none dark:bg-slate-800 dark:text-slate-300"
              >
                <option value="manual">{t('source.manual')}</option>
                <option value="website">{t('source.website')}</option>
                <option value="api">{t('source.api')}</option>
                <option value="email">{t('source.email')}</option>
                <option value="phone">{t('source.phone')}</option>
                <option value="chat">{t('source.chat')}</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">{t('tickets.due_date')}</label>
              <input
                type="datetime-local"
                value={form.due_at}
                onChange={(e) => setForm({...form, due_at: e.target.value})}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700/50 focus:border-blue-400 outline-none dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Assigné à — visible uniquement pour admin/sales */}
          {isAdmin && (
            <div>
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 block">
                {t('common.assigned_to')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserCircle2 className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                </div>
                <select
                  value={form.assigned_agent_id}
                  onChange={(e) => setForm({...form, assigned_agent_id: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700/50 focus:border-blue-400 outline-none appearance-none cursor-pointer dark:bg-slate-800 dark:text-slate-300"
                >
                  <option value="">{t('tickets.not_assigned')}</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <ChevronDown className="w-4 h-4 text-gray-400 dark:text-slate-500" />
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {errors.submit && (
            <div className="bg-red-50 dark:bg-red-900/30 rounded-xl p-3 flex items-center gap-2 text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{errors.submit}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t dark:border-slate-700/50">
            <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-xl border-2 border-gray-300 dark:border-slate-700/50 text-gray-700 dark:text-slate-300 font-medium hover:bg-gray-50 dark:hover:bg-slate-700/30">
              {t('common.cancel')}
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50">
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <CheckCircle className="w-4 h-4" />}
                {isEditing ? t('common.edit') : t('tickets.create')}
              </button>
            </div>
        </form>
      </div>
    </div>
  );
}
