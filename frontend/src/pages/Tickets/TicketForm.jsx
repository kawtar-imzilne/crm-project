import { useEffect, useState } from "react";
import api from "../../services/api";
import {
  Ticket, Building2, Tag, Flag, User, AlertCircle,
  CheckCircle, X, MessageCircle, UserPlus
} from "lucide-react";

export default function TicketForm({ ticket, onCancel, onSubmit, loading: externalLoading }) {
  const [form, setForm] = useState({
    client_id: "",
    subject: "",
    description: "",
    priority: "medium",
    category: "Général",
    assigned_to: "",
    custom_category: "",
  });

  const [clients, setClients] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(externalLoading || false);
  const [success, setSuccess] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isEditing = !!ticket;

 
  const canAssignUser = (user) => {
    return user.role === 'admin' || user.role === 'super_admin' || user.role.includes('support');
  };

  useEffect(() => {
    // Fetch clients
    api.get("/clients")
      .then(res => {
        setClients(res.data.data || res.data || []);
      })
      .catch(err => console.error("Erreur chargement clients:", err));

    // Fetch users
    setLoadingUsers(true);
    api.get("/users")
      .then(res => {
        setUsers(res.data.data || res.data || []);
      })
      .catch(err => console.error("Erreur chargement utilisateurs:", err))
      .finally(() => setLoadingUsers(false));

    // Fetch current user
    api.get("/me")
      .then(res => {
        const currentUser = res.data;
        // Si c'est un admin/support et qu'on crée un nouveau ticket, l'assigner automatiquement
        if (!isEditing && canAssignUser(currentUser)) {
          setForm(prev => ({ ...prev, assigned_to: currentUser.id }));
        }
      })
      .catch(err => console.error("Erreur récupération utilisateur:", err));

    if (isEditing && ticket) {
      // Vérifier si la catégorie est personnalisée (ne correspond pas aux options standard)
      const standardCategories = ["Technique", "Facturation", "Général", "Abonnement", "Compte", "Facturation-Erreur paiement", "Technique - Performance", "Backup - Sauvegarde"];
      const isCustom = !standardCategories.includes(ticket.category);
      
      setForm({
        client_id: ticket.client_id || "",
        subject: ticket.subject || "",
        description: ticket.description || "",
        priority: ticket.priority || "medium",
        category: isCustom ? "Autre" : (ticket.category || "Général"),
        assigned_to: ticket.assigned_to || "",
        custom_category: isCustom ? ticket.category : "",
      });
    }
  }, [isEditing, ticket]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.client_id) newErrors.client_id = "Le client est obligatoire";
    if (!form.subject.trim()) newErrors.subject = "Le sujet est obligatoire";
    if (!form.category) newErrors.category = "La catégorie est obligatoire";
    if (form.category === "Autre" && !form.custom_category.trim()) {
      newErrors.custom_category = "Veuillez spécifier la catégorie";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (submitted) return; // Prevent double submission
    
    const newErrors = validate();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setSubmitted(true);
    try {
      const submitForm = { ...form };
      // Si "Autre" est sélectionné, utiliser la catégorie personnalisée
      if (form.category === "Autre") {
        submitForm.category = form.custom_category;
      }
      delete submitForm.custom_category; // Ne pas envoyer ce champ au serveur

      if (isEditing && ticket?.id) {
        await api.put(`/tickets/${ticket.id}`, submitForm);
      } else {
        await api.post("/tickets", submitForm);
      }

      setSuccess(true);
      setTimeout(() => {
        if (onSubmit) {
          onSubmit(submitForm);
        }
        onCancel();
      }, 1500);
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const apiErrors = {};
        Object.keys(err.response.data.errors).forEach(key => {
          apiErrors[key] = err.response.data.errors[key][0];
        });
        setErrors(apiErrors);
      } else {
        setErrors({ submit: isEditing ? "Erreur lors de la modification" : "Erreur lors de la création" });
      }
    } finally {
      setLoading(false);
      setSubmitted(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden">

        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Ticket className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {isEditing ? "Modifier le ticket" : "Nouveau ticket"}
              </h2>
              <p className="text-xs text-blue-100">
                {isEditing ? "Mettre à jour les informations" : "Créer une nouvelle demande d'assistance"}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition"
          >
            <X size={18} />
          </button>
        </div>

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3">
            <CheckCircle className="text-green-500" size={20} />
            <span className="text-green-700 font-medium">
              {isEditing ? "Ticket modifié avec succès" : "Ticket créé avec succès"}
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

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                Client <span className="text-red-500">*</span>
              </label>
              <select
                name="client_id"
                value={form.client_id}
                onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border-2 transition outline-none
                  ${errors.client_id ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"}`}
              >
                <option value="">Sélectionner un client</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>{client.name}</option>
                ))}
              </select>
              {errors.client_id && <p className="text-red-500 text-xs mt-1">{errors.client_id}</p>}
            </div>

          <div>
  <label className="text-sm font-semibold text-gray-700 mb-2 block">
    Assigné à
  </label>

  <select
    name="assigned_to"
    value={form.assigned_to}
    onChange={handleChange}
    className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 transition outline-none"
  >
    <option value="">Non assigné</option>

    {loadingUsers ? (
      <option disabled>Chargement des utilisateurs...</option>
    ) : users.filter(u => ['admin', 'support'].includes(u.role)).length === 0 ? (
      <option disabled>Aucun admin ou support disponible</option>
    ) : (
      <>
        {/* Admin */}
        <optgroup label="👑 Administration">
          {users
            .filter(u => u.role === 'admin')
            .map(user => (
              <option key={user.id} value={user.id}>
                {user.name || user.email}
              </option>
            ))}
        </optgroup>

        {/* Support */}
        <optgroup label="🛠️ Équipe Support">
          {users
            .filter(u => u.role === 'support')
            .map(user => (
              <option key={user.id} value={user.id}>
                {user.name || user.email}
              </option>
            ))}
        </optgroup>
      </>
    )}
  </select>

  {!loadingUsers &&
    users.filter(u => ['admin', 'support'].includes(u.role)).length === 0 && (
      <p className="text-amber-600 text-xs mt-1">
        ⚠️ Aucun utilisateur disponible (admin ou support requis).
      </p>
    )}
</div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Sujet <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              placeholder="Ex: Problème de connexion à la plateforme"
              className={`w-full px-3 py-2.5 rounded-xl border-2 transition outline-none
                ${errors.subject ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"}`}
            />
            {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Décrivez le problème en détail..."
              className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 transition outline-none resize-none"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                Catégorie <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border-2 transition outline-none
                  ${errors.category ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"}`}
              >
                <option value="">Toutes catégories</option>
                <option value="Technique">🔧 Technique</option>
                <option value="Facturation">💰 Facturation</option>
                <option value="Général">📋 Général</option>
                <option value="Abonnement">🔄 Abonnement</option>
                <option value="Compte">👤 Compte</option>
                <option value="Facturation-Erreur paiement">  💳 Erreur paiement</option>
                <option value="Technique - Performance">  ⚡ Performance</option>
                <option value="Backup - Sauvegarde">  💾 Problème de sauvegarde</option>
                <option value="Autre">  ❓ Autre</option>
              </select>
              {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
              
              {/* Champ personnalisé pour "Autre" */}
              {form.category === "Autre" && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={form.custom_category}
                    onChange={(e) => {
                      setForm({ ...form, custom_category: e.target.value });
                      if (errors.custom_category) {
                        setErrors({ ...errors, custom_category: "" });
                      }
                    }}
                    placeholder="Spécifiez votre catégorie..."
                    className={`w-full px-3 py-2.5 rounded-xl border-2 transition outline-none
                      ${errors.custom_category ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-blue-400"}`}
                  />
                  {errors.custom_category && <p className="text-red-500 text-xs mt-1">{errors.custom_category}</p>}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Priorité</label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl border-2 border-gray-200 focus:border-blue-400 transition outline-none"
              >
                <option value="low">🟢 Basse</option>
                <option value="medium">🟡 Moyenne</option>
                <option value="high">🔴 Haute</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-5 py-2.5 border-2 border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {isEditing ? "Modification..." : "Création..."}
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  {isEditing ? "Modifier" : "Créer le ticket"}
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}