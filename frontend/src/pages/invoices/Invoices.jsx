import { useState, useEffect, useCallback } from 'react';
import { getInvoices, deleteInvoice } from '../../services/invoiceService';
import { getClients } from '../../services/clientService';
import { 
  Plus, Search, X, Eye, Edit2, Trash2, ChevronLeft, ChevronRight, 
  TrendingUp, Users, RefreshCw, FolderKanban, 
  CheckCircle, AlertCircle, Clock, FileText, CreditCard 
} from 'lucide-react';
import InvoiceForm from './InvoiceForm';
import InvoiceDetail from './InvoiceDetail';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [filters, setFilters] = useState({ status: '', client_id: '' });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});
  const [stats, setStats] = useState({
    total: 0,
    totalAmount: 0,
    pending: 0,
    overdue: 0
  });

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, ...filters, search };
      const res = await getInvoices(params);
      const data = res.data.data;
      const metaData = res.data.meta;
      setInvoices(data);
      setMeta(metaData);

      // Calcul des stats
      const total = metaData.total || data.length;
      const totalAmount = data.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const pending = data.filter(inv => inv.status === 'pending').length;
      const today = new Date().toISOString().split('T')[0];
      const overdue = data.filter(inv => inv.status === 'pending' && inv.due_date && inv.due_date < today).length;
      setStats({ total, totalAmount, pending, overdue });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, search, page]);

  useEffect(() => {
    fetchInvoices();
    getClients().then(res => setClients(res.data.data));
  }, [fetchInvoices]);

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette facture ?')) {
      await deleteInvoice(id);
      fetchInvoices();
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      paid: { label: 'Payée', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', dot: 'bg-emerald-500', icon: '✅' },
      pending: { label: 'En attente', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', dot: 'bg-amber-500', icon: '⏳' },
      cancelled: { label: 'Annulée', bg: 'bg-gray-50', text: 'text-gray-600', ring: 'ring-gray-200', dot: 'bg-gray-400', icon: '🚫' }
    };
    return config[status] || config.pending;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none transition-colors duration-300">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          {/* En-tête avec statistiques */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Factures
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">Gérez les factures et les paiements</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={fetchInvoices} className="p-2.5 rounded-xl bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 text-gray-600 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setEditingInvoice(null); setShowForm(true); }}
                  className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  Nouvelle facture
                </button>
              </div>
            </div>

            {/* Cartes statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Total factures</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{stats.total}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">Tous statuts confondus</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Montant total</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{stats.totalAmount.toLocaleString()} MAD</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">TTC</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">En attente</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{stats.pending}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}% des factures</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">En retard</p>
                    <p className="text-3xl font-bold text-rose-600 mt-1">{stats.overdue}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">Paiement urgent</p>
                  </div>
                  <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-rose-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50 mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder="Rechercher par client..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none text-sm"
                  />
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <select
                    value={filters.status || ''}
                    onChange={e => setFilters({ ...filters, status: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                  >
                    <option value="">Tous statuts</option>
                    <option value="paid">✅ Payée</option>
                    <option value="pending">⏳ En attente</option>
                    <option value="cancelled">🚫 Annulée</option>
                  </select>
                  <select
                    value={filters.client_id || ''}
                    onChange={e => setFilters({ ...filters, client_id: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                  >
                    <option value="">Tous clients</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {(filters.status || filters.client_id || search) && (
                    <button
                      onClick={() => { setFilters({}); setSearch(''); setPage(1); }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600/50 text-gray-600 dark:text-slate-400 text-sm font-medium transition flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tableau des factures */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-slate-50/30 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-slate-400">
                  {invoices.length} facture{invoices.length > 1 ? 's' : ''} trouvée{invoices.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-700/30">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">N°</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Montant</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Date émission</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Échéance</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/30">
                  {loading ? (
                    <tr><td colSpan="7" className="px-6 py-12 text-center"><div className="flex flex-col items-center gap-3"><div className="relative w-10 h-10"><div className="w-10 h-10 border-3 border-slate-200 rounded-full"></div><div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div></div><span className="text-sm text-slate-500">Chargement des factures...</span></div></td></tr>
                  ) : invoices.length === 0 ? (
                    <tr><td colSpan="7" className="px-6 py-12 text-center"><div className="flex flex-col items-center gap-3"><div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center"><FileText className="w-8 h-8 text-gray-400 dark:text-slate-500" /></div><div><p className="text-sm font-medium text-gray-900 dark:text-white">Aucune facture trouvée</p><p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Modifiez vos filtres ou créez une nouvelle facture</p></div><button onClick={() => { setEditingInvoice(null); setShowForm(true); }} className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl">+ Créer une facture</button></div></td></tr>
                  ) : (
                    invoices.map(inv => {
                      const statusStyle = getStatusBadge(inv.status);
                      const isOverdue = inv.status === 'pending' && inv.due_date && inv.due_date < new Date().toISOString().split('T')[0];
                      return (
                        <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors duration-150 group cursor-pointer" onClick={() => setSelectedInvoice(inv)}>
                          <td className="px-6 py-4 font-mono text-sm text-gray-600 dark:text-slate-400">#{inv.id}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                                <span className="text-xs font-bold text-blue-700">{inv.client?.name?.charAt(0).toUpperCase() || '?'}</span>
                              </div>
                              <span className="text-sm font-medium text-gray-700 dark:text-slate-300">{inv.client?.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-semibold text-gray-800 dark:text-slate-200">{inv.total_amount?.toLocaleString()} MAD</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">{inv.issued_date}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">
                            <span className={isOverdue ? 'text-rose-600 font-medium' : ''}>{inv.due_date}</span>
                            {isOverdue && <span className="ml-2 text-xs text-rose-500">(En retard)</span>}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text} ring-1 ${statusStyle.ring}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                              {statusStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={(e) => { e.stopPropagation(); setSelectedInvoice(inv); }} className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"><Eye className="w-4 h-4" /></button>
                              <button onClick={(e) => { e.stopPropagation(); setEditingInvoice(inv); setShowForm(true); }} className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition"><Edit2 className="w-4 h-4" /></button>
                              <button onClick={(e) => { e.stopPropagation(); handleDelete(inv.id); }} className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {meta.last_page > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gray-50/30 dark:bg-slate-800/50">
                <div className="text-sm text-gray-500 dark:text-slate-400">Page {page} sur {meta.last_page}</div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPage(p => p - 1)} disabled={page <= 1} className={`p-2 rounded-lg transition flex items-center gap-1 text-sm font-medium ${page <= 1 ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm'}`}><ChevronLeft className="w-4 h-4" /> Précédent</button>
                  <button onClick={() => setPage(p => p + 1)} disabled={page >= meta.last_page} className={`p-2 rounded-lg transition flex items-center gap-1 text-sm font-medium ${page >= meta.last_page ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm'}`}>Suivant <ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showForm && <InvoiceForm invoice={editingInvoice} onClose={() => setShowForm(false)} onRefresh={fetchInvoices} />}
      {selectedInvoice && <InvoiceDetail invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} onRefresh={fetchInvoices} />}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-slideUp { animation: slideUp 0.4s ease-out; }
      `}</style>
    </div>
  );
}