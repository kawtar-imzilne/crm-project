// src/pages/Tickets/TicketForm.jsx
import { useEffect, useState } from "react";
import api from "../../services/api";
import { Ticket, Building2, Flag, User, X, CheckCircle, AlertCircle, Phone, Mail } from "lucide-react";

export default function TicketForm({ ticket, onCancel, onSuccess }) {
  const [form, setForm] = useState({
    client_id: "",
    subject: "",
    description: "",
    priority: "medium",
    category: "Général",
    assigned_to: "",
  });
  const [clients, setClients] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isEditing = !!ticket;

  useEffect(() => {
    // Charger clients
    api.get("/clients").then(res => {
      setClients(res.data.data || res.data || []);
    }).catch(err => console.error(err));

    // Charger utilisateurs (pour assignation)
    api.get("/users").then(res => {
      const supports = (res.data.data || res.data || []).filter(u => 
        u.role === 'admin' || u.role === 'support'
      );
      setUsers(supports);
    }).catch(err => console.error(err));

    if (isEditing && ticket) {
      setForm({
        client_id: ticket.client_id || "",
        subject: ticket.subject || "",
        description: ticket.description || "",
        priority: ticket.priority || "medium",
        category: ticket.category || "Général",
        assigned_to: ticket.assigned_to || "",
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
    if (!form.client_id) newErrors.client_id = "Le client est obligatoire";
    if (!form.subject.trim()) newErrors.subject = "Le sujet est obligatoire";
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
      } else {
        await api.post("/tickets", form);
      }
      onSuccess();
    } catch (err) {
      console.error(err);
      setErrors({ submit: err.response?.data?.message || "Erreur lors de la création" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {isEditing ? "Modifier le ticket" : "Nouveau ticket"}
                </h2>
                <p className="text-blue-100 text-sm">
                  {isEditing ? "Modifier les informations" : "Créer un ticket après appel/email client"}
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
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Client <span className="text-red-500">*</span>
            </label>
            <select
              value={form.client_id}
              onChange={(e) => handleClientChange(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border-2 outline-none ${errors.client_id ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"}`}
            >
              <option value="">Sélectionner un client</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>{client.name} - {client.contact_email}</option>
              ))}
            </select>
            {errors.client_id && <p className="text-red-500 text-xs mt-1">{errors.client_id}</p>}
            
            {/* Infos client */}
            {selectedClient && (
              <div className="mt-3 p-3 bg-slate-50 rounded-xl flex gap-4 text-sm">
                <div className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-slate-400"/> {selectedClient.contact_email}</div>
                <div className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400"/> {selectedClient.contact_phone || '-'}</div>
              </div>
            )}
          </div>

          {/* Subject */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Sujet *</label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm({...form, subject: e.target.value})}
              className={`w-full px-3 py-2.5 rounded-xl border-2 outline-none ${errors.subject ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"}`}
              placeholder="Ex: Problème de connexion, Facture impayée..."
            />
            {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Description du problème</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({...form, description: e.target.value})}
              rows={4}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 outline-none resize-none"
              placeholder="Décrivez le problème rapporté par le client..."
            />
          </div>

          {/* Priority & Category */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Priorité</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({...form, priority: e.target.value})}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 outline-none"
              >
                <option value="low">🟢 Basse</option>
                <option value="medium">🟡 Moyenne</option>
                <option value="high">🟠 Haute</option>
                <option value="urgent">🔴 Urgente</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Catégorie</label>
              <select
                value={form.category}
                onChange={(e) => setForm({...form, category: e.target.value})}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 outline-none"
              >
                <option value="Technique">🔧 Technique</option>
                <option value="Facturation">💰 Facturation</option>
                <option value="Abonnement">🔄 Abonnement</option>
                <option value="Général">📋 Général</option>
                <option value="Compte">👤 Compte</option>
              </select>
            </div>
          </div>

          {/* Assignation */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Assigner à</label>
            <select
              value={form.assigned_to}
              onChange={(e) => setForm({...form, assigned_to: e.target.value})}
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 outline-none"
            >
              <option value="">Non assigné</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role === 'admin' ? 'Admin' : 'Support'})
                </option>
              ))}
            </select>
          </div>

          {/* Error */}
          {errors.submit && (
            <div className="bg-red-50 rounded-xl p-3 flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{errors.submit}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-xl border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-50">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <CheckCircle className="w-4 h-4" />}
              {isEditing ? "Modifier" : "Créer le ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}