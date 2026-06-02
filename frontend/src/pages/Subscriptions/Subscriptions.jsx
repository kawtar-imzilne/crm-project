import { useState, useEffect, useMemo } from 'react';
import { Plus, Search, RefreshCw, CreditCard, FileText, ArrowUpRight, AlertTriangle, CheckCircle2, TrendingUp, Users, XCircle, Clock, DollarSign, Percent, FolderKanban, Eye, Edit2, Trash2 } from 'lucide-react';
import { getSubscriptions, updateSubscription, deleteSubscription } from '../../services/subscriptionService';
import { getInvoices, createInvoice, addPayment } from '../../services/invoiceService';
import { getPayments } from '../../services/paymentService';
import { getClients } from '../../services/clientService';
import { getProducts } from '../../services/productService';
import { getNotifications, markAsRead, markAllAsRead } from '../../services/notificationService';
import SubscriptionTable from './SubscriptionTable';
import InvoiceTable from './InvoiceTable';
import PaymentTable from './PaymentTable';
import AnalyticsTab from './AnalyticsTab';
import NotificationsTab from './NotificationsTab';
import SubscriptionForm from './SubscriptionForm';
import SubscriptionDetailDrawer from './SubscriptionDetailDrawer';
import RecordPaymentModal from './RecordPaymentModal';

const TAB_OPTIONS = [
  { id: 'subscriptions', label: 'Abonnements' },
  { id: 'invoices', label: 'Factures' },
  { id: 'payments', label: 'Paiements' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'notifications', label: 'Notifications' },
];

const formatMoney = (value) => Number(value || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Subscriptions() {
  const [activeTab, setActiveTab] = useState('subscriptions');
  const [subscriptions, setSubscriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [editSubscription, setEditSubscription] = useState(null);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [recordPaymentInvoice, setRecordPaymentInvoice] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: '', clientId: '', paymentStatus: '', dateFrom: '', dateTo: '' });

  // State pour les statistiques
  const [stats, setStats] = useState({
    revenue: 0,
    monthly: 0,
    active: 0,
    expired: 0,
    unpaid: 0,
    overdue: 0,
    recent: 0,
    collection: 100
  });

  const loadData = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const [subsRes, invoicesRes, paymentsRes, clientsRes, productsRes, notificationsRes] = await Promise.all([
        getSubscriptions({ per_page: 100 }),
        getInvoices({ per_page: 100 }),
        getPayments({ per_page: 100 }),
        getClients({ per_page: 100 }),
        getProducts(),
        getNotifications({ per_page: 20 }),
      ]);

      const subscriptionsData = subsRes.data?.data || subsRes.data || [];
      const invoicesData = invoicesRes.data?.data || invoicesRes.data || [];
      const paymentsData = paymentsRes.data?.data || paymentsRes.data || [];

      setSubscriptions(subscriptionsData);
      setInvoices(invoicesData);
      setPayments(paymentsData);
      setClients(clientsRes.data?.data || clientsRes.data || []);
      setProducts(productsRes.data?.data || productsRes.data || []);
      setNotifications(notificationsRes.data?.data || notificationsRes.data || []);

      // Calculer les statistiques
      const validInvoices = invoicesData.filter((invoice) => !!invoice.total_amount);
      const totalRevenue = validInvoices.reduce((sum, invoice) => sum + Number(invoice.total_amount || 0), 0);
      const monthlyRevenue = subscriptionsData.reduce((sum, sub) => {
        const price = Number(sub.product?.price || 0);
        if (!price) return sum;
        return sum + (sub.type === 'yearly' ? price / 12 : price);
      }, 0);
      const activeSubscriptions = subscriptionsData.filter((sub) => sub.status === 'active').length;
      const expiredSubscriptions = subscriptionsData.filter((sub) => sub.status === 'expired').length;
      const unpaidInvoices = invoicesData.filter((invoice) => invoice.status === 'unpaid').length;
      const overdueInvoices = invoicesData.filter((invoice) => invoice.status === 'overdue').length;
      const recentPayments = paymentsData
        .filter((payment) => {
          const date = payment.payment_date ? new Date(payment.payment_date) : null;
          return date && new Date() - date <= 1000 * 60 * 60 * 24 * 30;
        })
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
      const paidRevenue = paymentsData.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
      const collectionRate = totalRevenue > 0 ? Math.round((paidRevenue / totalRevenue) * 100) : 100;

      setStats({
        revenue: totalRevenue,
        monthly: monthlyRevenue,
        active: activeSubscriptions,
        expired: expiredSubscriptions,
        unpaid: unpaidInvoices,
        overdue: overdueInvoices,
        recent: recentPayments,
        collection: collectionRate
      });

    } catch (error) {
      console.error(error);
      setErrorMessage('Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      const searchValue = filters.search.toLowerCase();
      const clientName = sub.client?.name?.toLowerCase() || '';
      const productName = sub.product?.name?.toLowerCase() || '';
      const statusMatch = !filters.status || sub.status === filters.status;
      const searchMatch = !searchValue || clientName.includes(searchValue) || productName.includes(searchValue) || String(sub.id).includes(searchValue);
      const clientMatch = !filters.clientId || sub.client_id === Number(filters.clientId);
      const dateFromMatch = !filters.dateFrom || new Date(sub.start_date) >= new Date(filters.dateFrom);
      const dateToMatch = !filters.dateTo || new Date(sub.end_date) <= new Date(filters.dateTo);
      return statusMatch && searchMatch && clientMatch && dateFromMatch && dateToMatch;
    });
  }, [subscriptions, filters]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const searchValue = filters.search.toLowerCase();
      const clientName = invoice.client?.name?.toLowerCase() || '';
      const statusMatch = !filters.paymentStatus || invoice.status === filters.paymentStatus;
      const searchMatch = !searchValue || clientName.includes(searchValue) || String(invoice.id).includes(searchValue);
      const clientMatch = !filters.clientId || invoice.client_id === Number(filters.clientId);
      const dateFromMatch = !filters.dateFrom || new Date(invoice.issued_date) >= new Date(filters.dateFrom);
      const dateToMatch = !filters.dateTo || new Date(invoice.due_date) <= new Date(filters.dateTo);
      return statusMatch && searchMatch && clientMatch && dateFromMatch && dateToMatch;
    });
  }, [invoices, filters]);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const searchValue = filters.search.toLowerCase();
      const clientName = payment.invoice?.client?.name?.toLowerCase() || '';
      const searchMatch = !searchValue || clientName.includes(searchValue) || String(payment.invoice?.id).includes(searchValue);
      return searchMatch;
    });
  }, [payments, filters.search]);

  const openCreateModal = () => {
    setEditSubscription(null);
    setShowSubscriptionModal(true);
  };

  const handleSubscriptionSaved = async () => {
    setShowSubscriptionModal(false);
    setSuccessMessage('Les données ont été mises à jour.');
    await loadData();
  };

  const handleDeleteSubscription = async (sub) => {
    if (!window.confirm('Supprimer cet abonnement ?')) return;
    try {
      await deleteSubscription(sub.id);
      await loadData();
      setSuccessMessage('Abonnement supprimé.');
    } catch (error) {
      setErrorMessage('Impossible de supprimer l’abonnement.');
    }
  };

  const handleGenerateInvoice = async (sub) => {
    try {
      await createInvoice({ subscription_id: sub.id });
      setSuccessMessage('Facture générée avec succès.');
      await loadData();
    } catch (error) {
      setErrorMessage('Impossible de générer la facture pour le moment.');
    }
  };

  const handleRecordPayment = (invoice) => {
    setRecordPaymentInvoice(invoice);
  };

  const handleMarkNotificationRead = async (notification) => {
    try {
      await markAsRead(notification.id);
      await loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await markAllAsRead();
      await loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleExportInvoice = (invoice) => {
    const url = `/api/invoices/${invoice.id}/pdf`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none transition-colors duration-300">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          
          {/* Header avec statistiques */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Dashboard des abonnements
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">Gérez les abonnements, factures et paiements en un seul endroit</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => loadData()}
                  className="p-2.5 rounded-xl bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 text-gray-600 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200"
                  title="Actualiser"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={openCreateModal}
                  className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  Nouvel abonnement
                </button>
              </div>
            </div>

            {/* Cartes Statistiques - Style identique à Leads */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Carte Revenu total */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Revenu total</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{formatMoney(stats.revenue)} DH</p>
                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      +14.2% vs dernier mois
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <ArrowUpRight className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              
              {/* Carte Revenu mensuel */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Revenu mensuel</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{formatMoney(stats.monthly)} DH</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">Moyenne mensuelle</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </div>
              
              {/* Carte Abonnements actifs */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Abonnements actifs</p>
                    <p className="text-3xl font-bold text-indigo-600 mt-1">{stats.active}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">Souscriptions en cours</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </div>
              
              {/* Carte Abonnements expirés */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Abonnements expirés</p>
                    <p className="text-3xl font-bold text-rose-600 mt-1">{stats.expired}</p>
                    <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      -6.8% vs dernier mois
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-rose-600" />
                  </div>
                </div>
              </div>

              {/* Carte Factures impayées */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Factures impayées</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{stats.unpaid}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">En attente de paiement</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>

              {/* Carte Factures en retard */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Factures en retard</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{stats.overdue}</p>
                    <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Action requise
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>

              {/* Carte Paiements récents */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Paiements récents</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{formatMoney(stats.recent)} DH</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">30 derniers jours</p>
                  </div>
                  <div className="w-12 h-12 bg-slate-100 dark:bg-slate-700/50 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-gray-600 dark:text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Carte Taux de collecte */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">Taux de collecte</p>
                    <p className="text-3xl font-bold text-green-600 mt-1">{stats.collection}%</p>
                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      +3.1% vs dernier mois
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <Percent className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50 mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Search */}
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder="Rechercher un abonnement (client, produit, ID)..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-sm"
                  />
                </div>
                
                {/* Filters */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="relative">
                    <select
                      value={filters.status}
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                    >
                      <option value="">Tous les statuts</option>
                      <option value="active">✅ Actif</option>
                      <option value="expired">⏰ Expiré</option>
                      <option value="cancelled">❌ Annulé</option>
                      <option value="pending">⏳ En attente</option>
                    </select>
                  </div>
                  
                  <div className="relative">
                    <select
                      value={filters.clientId}
                      onChange={(e) => handleFilterChange('clientId', e.target.value)}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                    >
                      <option value="">Tous les clients</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="relative">
                    <select
                      value={filters.paymentStatus}
                      onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                    >
                      <option value="">Tous les paiements</option>
                      <option value="paid">✅ Payée</option>
                      <option value="unpaid">⏳ Impayée</option>
                      <option value="overdue">🔴 En retard</option>
                    </select>
                  </div>
                  
                  {(filters.status || filters.clientId || filters.paymentStatus || filters.search) && (
                    <button
                      onClick={() => {
                        setFilters({ search: '', status: '', clientId: '', paymentStatus: '', dateFrom: '', dateTo: '' });
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600/50 text-gray-600 dark:text-slate-400 text-sm font-medium transition-all duration-200 flex items-center gap-1.5"
                    >
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>
              
              {/* Date filters */}
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 dark:bg-slate-800 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none"
                  placeholder="Date début"
                />
                <span className="text-gray-400 dark:text-slate-500 text-sm">à</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 dark:bg-slate-800 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none"
                  placeholder="Date fin"
                />
              </div>
            </div>
          </div>

          {/* Onglets */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="border-b border-gray-100 dark:border-slate-700/30">
              <nav className="flex gap-1 px-4">
                {TAB_OPTIONS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 text-sm font-medium transition-all duration-200 border-b-2 ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'notifications' && unreadCount > 0 && (
                      <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-semibold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'subscriptions' && (
                <SubscriptionTable
                  subscriptions={filteredSubscriptions}
                  loading={loading}
                  onView={(sub) => setSelectedSubscription(sub)}
                  onEdit={(sub) => { setEditSubscription(sub); setShowSubscriptionModal(true); }}
                  onDelete={handleDeleteSubscription}
                  onGenerateInvoice={handleGenerateInvoice}
                />
              )}

              {activeTab === 'invoices' && (
                <InvoiceTable
                  invoices={filteredInvoices}
                  loading={loading}
                  onView={(invoice) => setSelectedSubscription({ id: invoice.subscription_id, client: invoice.client, product: invoice.product, ...invoice })}
                  onExport={handleExportInvoice}
                  onRecordPayment={handleRecordPayment}
                />
              )}

              {activeTab === 'payments' && (
                <PaymentTable payments={filteredPayments} loading={loading} />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsTab invoices={invoices} subscriptions={subscriptions} payments={payments} />
              )}

              {activeTab === 'notifications' && (
                <NotificationsTab 
                  notifications={notifications} 
                  unreadCount={unreadCount} 
                  onMarkRead={handleMarkNotificationRead} 
                  onMarkAllRead={handleMarkAllNotificationsRead} 
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showSubscriptionModal && (
        <SubscriptionForm
          subscription={editSubscription}
          onClose={() => setShowSubscriptionModal(false)}
          onSaved={handleSubscriptionSaved}
        />
      )}

      {selectedSubscription && (
        <SubscriptionDetailDrawer
          subscription={selectedSubscription}
          invoices={invoices}
          payments={payments}
          onClose={() => setSelectedSubscription(null)}
        />
      )}

      {recordPaymentInvoice && (
        <RecordPaymentModal
          invoice={recordPaymentInvoice}
          onClose={() => setRecordPaymentInvoice(null)}
          onSaved={() => {
            setRecordPaymentInvoice(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}