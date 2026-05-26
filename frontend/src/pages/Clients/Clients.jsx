import { useCallback, useEffect, useState } from "react";
import ClientDetail from "./ClientDetails";
import ClientForm from "./ClientForm";
import api from "../../services/api";
import {
  Plus, Search, X, Eye, Edit2, Trash2,
  ChevronLeft, ChevronRight, Users, Building2,
  Download, RefreshCw, FolderKanban, MapPin, Mail, Phone,
  UserCheck, TrendingUp, Globe, Award, Star, Briefcase, 
  ShoppingBag, Home, Car, Utensils, Heart, Zap, StickyNote,
  CheckCircle, AlertCircle, Target, Flag
} from "lucide-react";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [filters, setFilters] = useState({ city: "", category_id: "", status: "", priority: "" });
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});
  const [stats, setStats] = useState({ total: 0, converted: 0, inProgress: 0, highPriority: 0 });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  // Fonction pour obtenir la couleur et l'icône selon la catégorie
  const getCategoryStyle = (categoryName) => {
    const categories = {
      'Entreprise': { color: 'blue', bg: 'bg-blue-100', text: 'text-blue-700', icon: Briefcase, gradient: 'from-blue-500 to-blue-600' },
      'PME': { color: 'cyan', bg: 'bg-cyan-100', text: 'text-cyan-700', icon: Building2, gradient: 'from-cyan-500 to-cyan-600' },
      'Startup': { color: 'purple', bg: 'bg-purple-100', text: 'text-purple-700', icon: Zap, gradient: 'from-purple-500 to-purple-600' },
      'Grande Entreprise': { color: 'indigo', bg: 'bg-indigo-100', text: 'text-indigo-700', icon: Award, gradient: 'from-indigo-500 to-indigo-600' },
      'Commerce': { color: 'green', bg: 'bg-green-100', text: 'text-green-700', icon: ShoppingBag, gradient: 'from-green-500 to-green-600' },
      'Immobilier': { color: 'orange', bg: 'bg-orange-100', text: 'text-orange-700', icon: Home, gradient: 'from-orange-500 to-orange-600' },
      'Automobile': { color: 'red', bg: 'bg-red-100', text: 'text-red-700', icon: Car, gradient: 'from-red-500 to-red-600' },
      'Restaurant': { color: 'amber', bg: 'bg-amber-100', text: 'text-amber-700', icon: Utensils, gradient: 'from-amber-500 to-amber-600' },
      'Santé': { color: 'emerald', bg: 'bg-emerald-100', text: 'text-emerald-700', icon: Heart, gradient: 'from-emerald-500 to-emerald-600' },
      'Par défaut': { color: 'gray', bg: 'bg-gray-100', text: 'text-gray-700', icon: Star, gradient: 'from-gray-500 to-gray-600' }
    };
    return categories[categoryName] || categories['Par défaut'];
  };

  // Fonction pour obtenir une couleur aléatoire mais cohérente pour les icônes clients
  const getClientIconColor = (id) => {
    const colors = [
      { bg: 'from-blue-100 to-blue-50', icon: 'text-blue-600', gradient: 'from-blue-500 to-blue-600' },
      { bg: 'from-purple-100 to-purple-50', icon: 'text-purple-600', gradient: 'from-purple-500 to-purple-600' },
      { bg: 'from-green-100 to-green-50', icon: 'text-green-600', gradient: 'from-green-500 to-green-600' },
      { bg: 'from-orange-100 to-orange-50', icon: 'text-orange-600', gradient: 'from-orange-500 to-orange-600' },
      { bg: 'from-pink-100 to-pink-50', icon: 'text-pink-600', gradient: 'from-pink-500 to-pink-600' },
      { bg: 'from-indigo-100 to-indigo-50', icon: 'text-indigo-600', gradient: 'from-indigo-500 to-indigo-600' },
    ];
    return colors[id % colors.length];
  };

  const getStatusStyle = (status) => {
    const config = {
      converted: { label: 'Converti', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', dot: 'bg-emerald-500' },
      in_progress: { label: 'En progression', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', dot: 'bg-amber-500' },
    };
    return config[status] || { label: status || '-', bg: 'bg-gray-50', text: 'text-gray-600', ring: 'ring-gray-200', dot: 'bg-gray-400' };
  };

  const getPriorityStyle = (priority) => {
    const config = {
      low: { label: 'Basse', bg: 'bg-slate-50', text: 'text-slate-600', ring: 'ring-slate-200', dot: 'bg-slate-400' },
      medium: { label: 'Moyenne', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', dot: 'bg-amber-500' },
      high: { label: 'Haute', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-200', dot: 'bg-red-500' },
    };
    return config[priority] || { label: priority || '-', bg: 'bg-gray-50', text: 'text-gray-600', ring: 'ring-gray-200', dot: 'bg-gray-400' };
  };

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        ...(filters.city && { city: filters.city }),
        ...(filters.category_id && { category_id: filters.category_id }),
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
      };
      const response = await api.get("/clients", { params });
      const clientsData = response.data.data || [];
      const metaData = response.data.meta || {};
      setClients(clientsData);
      setMeta(metaData);

      setStats({
        total: metaData.total || clientsData.length,
        converted: clientsData.filter(client => client.status === "converted").length,
        inProgress: clientsData.filter(client => client.status === "in_progress").length,
        highPriority: clientsData.filter(client => client.priority === "high").length,
      });
    } catch (error) {
      console.error("Erreur chargement clients:", error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    const handleLeadEvent = () => {
      fetchClients();
    };

    window.addEventListener('leadUpdated', handleLeadEvent);
    window.addEventListener('leadCreated', handleLeadEvent);

    return () => {
      window.removeEventListener('leadUpdated', handleLeadEvent);
      window.removeEventListener('leadCreated', handleLeadEvent);
    };
  }, [fetchClients]);

  const filteredClients = clients.filter(client =>
    searchText.trim() === "" ||
    client.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    client.city?.toLowerCase().includes(searchText.toLowerCase()) ||
    client.contact_email?.toLowerCase().includes(searchText.toLowerCase()) ||
    client.contact_phone?.includes(searchText)
  );

  const handleDelete = (id) => {
    setClientToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!clientToDelete) return;
    try {
      await api.delete(`/clients/${clientToDelete}`);
      fetchClients();
    } catch (error) {
      console.error("Erreur suppression:", error);
    } finally {
      setShowDeleteConfirm(false);
      setClientToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setClientToDelete(null);
  };

  const resetFilters = () => {
    setFilters({ city: "", category_id: "", status: "", priority: "" });
    setSearchText("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Clients
                </h1>
                <p className="text-slate-500 mt-1">Gérez votre portefeuille clients</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={fetchClients} className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all" title="Actualiser">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all" title="Exporter">
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setEditingClient(null); setShowForm(true); }}
                  className="group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  Nouveau client
                </button>
              </div>
            </div>

            {/* Cartes statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Total clients</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{stats.total}</p>
                    <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {stats.total > 0 ? `${stats.total} au total` : 'Aucun client'}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Converti</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.converted}</p>
                    <p className="text-xs text-slate-500 mt-2">Clients marqués comme convertis</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">En progression</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{stats.inProgress}</p>
                    <p className="text-xs text-slate-500 mt-2">Clients en cours de suivi</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Priorité haute</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{stats.highPriority}</p>
                    <p className="text-xs text-slate-500 mt-2">Clients nécessitant une attention prioritaire</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher par nom, ville, email, téléphone..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-sm"
                  />
                </div>
                
                <div className="flex items-center gap-3 flex-wrap">
                  <select
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">Toutes les villes</option>
                    <option value="Casablanca">📍 Casablanca</option>
                    <option value="Rabat">📍 Rabat</option>
                    <option value="Marrakech">📍 Marrakech</option>
                    <option value="Fès">📍 Fès</option>
                    <option value="Tanger">📍 Tanger</option>
                    <option value="Agadir">📍 Agadir</option>
                  </select>

                  <select
                    value={filters.category_id}
                    onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">Toutes catégories</option>
                  </select>

                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">Tous statuts</option>
                    <option value="in_progress">En progression</option>
                    <option value="converted">Converti</option>
                  </select>

                  <select
                    value={filters.priority}
                    onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">Toutes priorités</option>
                    <option value="low">Basse</option>
                    <option value="medium">Moyenne</option>
                    <option value="high">Haute</option>
                  </select>

                  {(filters.city || filters.category_id || filters.status || filters.priority || searchText) && (
                    <button
                      onClick={resetFilters}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium transition-all flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tableau des clients */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">
                  {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''} trouvé{filteredClients.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Localisation</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Priorité</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Catégorie</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Notes</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-10 h-10">
                            <div className="w-10 h-10 border-3 border-slate-200 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                          </div>
                          <span className="text-sm text-slate-500">Chargement des clients...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredClients.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                            <Users className="w-8 h-8 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">Aucun client trouvé</p>
                            <p className="text-xs text-slate-500 mt-1">Modifiez vos filtres ou créez un nouveau client</p>
                          </div>
                          <button onClick={() => { setEditingClient(null); setShowForm(true); }} className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors">
                            + Créer un client
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredClients.map(client => {
                      const iconColor = getClientIconColor(client.id);
                      const categoryStyle = getCategoryStyle(client.category?.name);
                      const CategoryIcon = categoryStyle.icon;
                      
                      return (
                        <tr key={client.id} className="hover:bg-slate-50/50 transition-colors duration-150 group cursor-pointer" onClick={() => setSelectedClient(client)}>
                          {/* Colonne Client avec icône colorée */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${iconColor.bg} flex items-center justify-center shadow-sm`}>
                                <Building2 className={`w-5 h-5 ${iconColor.icon}`} />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">{client.name}</p>
                                <p className="text-xs text-slate-400">ID: #{client.id}</p>
                              </div>
                            </div>
                          </td>
                          
                          {/* Colonne Contact - Icônes neutres (grises) */}
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              {client.contact_name && (
                                <p className="text-sm text-slate-600 flex items-center gap-1.5">
                                  <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                                  {client.contact_name}
                                </p>
                              )}
                              {client.contact_email && (
                                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                                  <Mail className="w-3 h-3 text-slate-400" />
                                  {client.contact_email}
                                </p>
                              )}
                              {client.contact_phone && (
                                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  {client.contact_phone}
                                </p>
                              )}
                            </div>
                          </td>
                          
                          {/* Colonne Localisation - Icône neutre (grise) */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-sm text-slate-600">{client.city || "-"}</span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            {(() => {
                              const statusStyle = getStatusStyle(client.status);
                              return (
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text} ring-1 ${statusStyle.ring}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                                  {statusStyle.label}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="px-6 py-4">
                            {(() => {
                              const priorityStyle = getPriorityStyle(client.priority);
                              return (
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${priorityStyle.bg} ${priorityStyle.text} ring-1 ${priorityStyle.ring}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`}></span>
                                  {priorityStyle.label}
                                </span>
                              );
                            })()}
                          </td>
                          
                          {/* Colonne Catégorie avec Chip stylisé et icône colorée */}
                          <td className="px-6 py-4">
                            {client.category?.name ? (
                              <div className="inline-flex items-center gap-2">
                                <div className={`p-1.5 rounded-lg ${categoryStyle.bg}`}>
                                  <CategoryIcon className={`w-3.5 h-3.5 ${categoryStyle.text}`} />
                                </div>
                                <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold ${categoryStyle.bg} ${categoryStyle.text} ring-1 ring-inset ring-current/20`}>
                                  {client.category.name}
                                </span>
                              </div>
                            ) : (
                              <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium bg-gray-100 text-gray-500">
                                Non catégorisé
                              </span>
                            )}
                           </td>
                          
                      
                         {/* Colonne Notes - Aperçu court sans tooltip */}
<td className="px-6 py-4 max-w-xs">
  {client.notes ? (
    <div className="flex items-center gap-1.5">
      <StickyNote className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
      <p className="text-xs text-slate-600 line-clamp-2">
        {client.notes.length > 60 ? client.notes.substring(0, 60) + '...' : client.notes}
      </p>
    </div>
  ) : (
    <div className="flex items-center gap-1.5">
      <StickyNote className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
      <p className="text-xs text-slate-300 italic">Aucune note</p>
    </div>
  )}
</td>
                          
                          {/* Colonne Actions avec boutons stylisés */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={(e) => { e.stopPropagation(); setSelectedClient(client); }}
                                className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 group/btn"
                                title="Voir détails"
                              >
                                <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); setEditingClient(client); setShowForm(true); }}
                                className="p-2 rounded-xl text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200 group/btn"
                                title="Modifier"
                              >
                                <Edit2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDelete(client.id); }}
                                className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200 group/btn"
                                title="Supprimer"
                              >
                                <Trash2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button>
                            </div>
                           </td>
                          </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
                <div className="text-sm text-slate-500">
                  Page {page} sur {meta.last_page}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(p => p-1)}
                    disabled={page <= 1}
                    className={`p-2 rounded-lg transition-all flex items-center gap-1 text-sm font-medium ${
                      page <= 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédent
                  </button>
                  <button
                    onClick={() => setPage(p => p+1)}
                    disabled={page >= meta.last_page}
                    className={`p-2 rounded-lg transition-all flex items-center gap-1 text-sm font-medium ${
                      page >= meta.last_page ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    Suivant
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showForm && (
        <ClientForm
          client={editingClient}
          onCancel={() => setShowForm(false)}
          onSuccess={fetchClients}
        />
      )}
      {selectedClient && (
        <ClientDetail
          client={selectedClient}
          onClose={() => setSelectedClient(null)}
          onRefresh={fetchClients}
        />
      )}
      
      {/* Modal de confirmation stylisé */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-lg flex items-center justify-center z-50 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-white/20 animate-in scale-95 duration-300">
            <div className="relative bg-gradient-to-r from-red-600/10 to-rose-600/10 p-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500 rounded-full blur-lg opacity-50 animate-pulse"></div>
                  <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center shadow-lg">
                    <Trash2 className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Confirmation</h3>
                  <p className="text-xs text-slate-500">Voulez-vous continuer ?</p>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="bg-gradient-to-r from-red-50/50 to-rose-50/50 rounded-xl p-4 backdrop-blur-sm border border-red-100">
                <p className="text-center text-slate-700 font-medium">
                  Supprimer <span className="font-bold text-red-600">ce client</span> ?
                </p>
                <div className="flex items-center justify-center gap-4 mt-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <div className="w-1 h-1 rounded-full bg-red-400"></div>
                    Toutes les données associées seront supprimées
                  </span>
                </div>
              </div>
            </div>
            
            <div className="p-6 pt-0 flex gap-3">
              <button
                onClick={cancelDelete}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 shadow-sm"
              >
                Non, annuler
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white text-sm font-semibold shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group"
              >
                <Trash2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}