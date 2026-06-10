import { useState, useEffect, useCallback } from 'react';
import { getInvoices, deleteInvoice, downloadInvoicePdf, sendInvoiceByEmail } from '../../services/invoiceService';
import { getClients } from '../../services/clientService';
import { useSettings } from "../../context/SettingsContext";
import { useToast } from '../../hooks/useToast';
import { 
  Plus, Search, X, Eye, Edit2, Trash2, ChevronLeft, ChevronRight, 
  TrendingUp, Users, RefreshCw, FolderKanban, 
  CheckCircle, AlertCircle, Clock, FileText, CreditCard, Download, Mail, Send, FileSpreadsheet
} from 'lucide-react';
import { utils, writeFile } from 'xlsx';
import InvoiceForm from './InvoiceForm';
import InvoiceDetail from './InvoiceDetail';

export default function Invoices() {
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const toast = useToast();
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [filters, setFilters] = useState({ status: '', client_id: '' });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [page, setPage] = useState(1);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailInvoice, setEmailInvoice] = useState(null);
  const [emailAddress, setEmailAddress] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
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
    if (window.confirm(t('invoices.delete_confirm'))) {
      await deleteInvoice(id);
      fetchInvoices();
    }
  };

  const handleExportExcel = () => {
    const exportData = invoices.map(inv => ({
      [t('invoices.number_column')]: `#${inv.id}`,
      [t('invoices.client_column')]: inv.client?.name ?? '—',
      [t('invoices.amount_column')]: formatCurrency(inv.total_amount),
      [t('invoices.issue_date')]: formatDate(inv.issued_date),
      [t('invoices.due_date')]: formatDate(inv.due_date),
      [t('invoices.status_column')]: t(`invoices.${inv.status}`) || inv.status,
    }));
    const ws = utils.json_to_sheet(exportData);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, t('invoices.export_sheet_name') || 'Invoices');
    writeFile(wb, `invoices_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const handleDownloadPdf = async (id) => {
    try {
      const res = await downloadInvoicePdf(id);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice_${id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(t('invoices.pdf_error'), error);
    }
  };

  const handleSendEmail = (invoice) => {
    const customerEmail = invoice.client?.contact_email || '';
    setEmailInvoice(invoice);
    setEmailAddress(customerEmail);
    setShowEmailModal(true);
  };

  const handleSendEmailConfirm = async () => {
    if (!emailAddress || !emailInvoice) return;
    setSendingEmail(true);
    try {
      await sendInvoiceByEmail(emailInvoice.id, { email: emailAddress });
      toast.success(t('invoices.email_sent'));
      setShowEmailModal(false);
      setEmailInvoice(null);
      fetchInvoices();
    } catch (error) {
      const data = error.response?.data;
      toast.error(data?.error || t('invoices.email_error'));
    } finally {
      setSendingEmail(false);
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      draft: { label: t('invoices.draft'), bg: 'bg-slate-50', text: 'text-slate-700', ring: 'ring-slate-200', dot: 'bg-slate-400', icon: '📝' },
      sent: { label: t('invoices.sent'), bg: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200', dot: 'bg-blue-500', icon: '📤' },
      paid: { label: t('invoices.paid'), bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', dot: 'bg-emerald-500', icon: '✅' },
      overdue: { label: t('invoices.overdue'), bg: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200', dot: 'bg-rose-500', icon: '⚠️' },
      cancelled: { label: t('invoices.cancelled'), bg: 'bg-gray-50', text: 'text-gray-600', ring: 'ring-gray-200', dot: 'bg-gray-400', icon: '🚫' }
    };
    return config[status] || config.draft;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none transition-colors duration-300">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  {t('invoices.title')}
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">{t('invoices.description')}</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={handleExportExcel} className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition flex items-center gap-2 text-sm font-medium">
                  <FileSpreadsheet className="w-4 h-4" />
                  {t('invoices.export_excel')}
                </button>
                <button onClick={fetchInvoices} className="p-2.5 rounded-xl bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 text-gray-600 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setEditingInvoice(null); setShowForm(true); }}
                  className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  {t('invoices.new_invoice')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('invoices.total')}</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{formatNumber(stats.total)}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{t('common.all')}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('invoices.total_amount')}</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{formatCurrency(stats.totalAmount)}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{t('invoices.ttc')}</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('invoices.pending')}</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{formatNumber(stats.pending)}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}% {t('invoices.invoice_percent')}</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('invoices.overdue')}</p>
                    <p className="text-3xl font-bold text-rose-600 mt-1">{formatNumber(stats.overdue)}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{t('invoices.urgent_payment')}</p>
                  </div>
                  <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-rose-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50 mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder={t("invoices.search")}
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
                    <option value="">{t('invoices.all_statuses')}</option>
                    <option value="draft">📝 {t('invoices.draft')}</option>
                    <option value="sent">📤 {t('invoices.sent')}</option>
                    <option value="paid">✅ {t('invoices.paid')}</option>
                    <option value="overdue">⚠️ {t('invoices.overdue')}</option>
                    <option value="cancelled">🚫 {t('invoices.cancelled')}</option>
                  </select>
                  <select
                    value={filters.client_id || ''}
                    onChange={e => setFilters({ ...filters, client_id: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                  >
                    <option value="">{t('invoices.all_clients')}</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {(filters.status || filters.client_id || search) && (
                    <button
                      onClick={() => { setFilters({}); setSearch(''); setPage(1); }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600/50 text-gray-600 dark:text-slate-400 text-sm font-medium transition flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t('invoices.reset')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-slate-50/30 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-slate-400">
                  {invoices.length} {invoices.length > 1 ? t('invoices.found_plural') : t('invoices.found')}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-700/30">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('invoices.number_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('invoices.client_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('invoices.amount_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('invoices.issue_date')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('invoices.due_date')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('invoices.status_column')}</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('invoices.actions_column')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/30">
                  {loading ? (
                    <tr><td colSpan="7" className="px-6 py-12 text-center"><div className="flex flex-col items-center gap-3"><div className="relative w-10 h-10"><div className="w-10 h-10 border-3 border-slate-200 rounded-full"></div><div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div></div><span className="text-sm text-slate-500">{t('invoices.loading')}</span></div></td></tr>
                  ) : invoices.length === 0 ? (
                    <tr><td colSpan="7" className="px-6 py-12 text-center"><div className="flex flex-col items-center gap-3"><div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center"><FileText className="w-8 h-8 text-gray-400 dark:text-slate-500" /></div><div><p className="text-sm font-medium text-gray-900 dark:text-white">{t('invoices.no_invoices')}</p><p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{t('invoices.no_invoices_hint')}</p></div><button onClick={() => { setEditingInvoice(null); setShowForm(true); }} className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl">{t('invoices.create')}</button></div></td></tr>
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
                          <td className="px-6 py-4 font-semibold text-gray-800 dark:text-slate-200">{formatCurrency(inv.total_amount)}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">{formatDate(inv.issued_date)}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">
                            <span className={isOverdue ? 'text-rose-600 font-medium' : ''}>{formatDate(inv.due_date)}</span>
                            {isOverdue && <span className="ml-2 text-xs text-rose-500">{t('invoices.overdue_label')}</span>}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text} ring-1 ${statusStyle.ring}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                              {statusStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={(e) => { e.stopPropagation(); setSelectedInvoice(inv); }} className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition" title={t('invoices.view')}>
                                <Eye className="w-4 h-4" />
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); setEditingInvoice(inv); setShowForm(true); }} className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition" title={t('invoices.edit')}>
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); handleDownloadPdf(inv.id); }} className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition" title={t('invoices.download_pdf')}>
                                <Download className="w-4 h-4" />
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); handleSendEmail(inv); }} className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition" title={t('invoices.send_email')}>
                                <Mail className="w-4 h-4" />
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); handleDelete(inv.id); }} className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition" title={t('invoices.delete')}>
                                <Trash2 className="w-4 h-4" />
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
            {meta.last_page > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gray-50/30 dark:bg-slate-800/50">
                <div className="text-sm text-gray-500 dark:text-slate-400">{t('invoices.page')} {page} {t('invoices.of')} {meta.last_page}</div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPage(p => p - 1)} disabled={page <= 1} className={`p-2 rounded-lg transition flex items-center gap-1 text-sm font-medium ${page <= 1 ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm'}`}><ChevronLeft className="w-4 h-4" /> {t('invoices.previous')}</button>
                  <button onClick={() => setPage(p => p + 1)} disabled={page >= meta.last_page} className={`p-2 rounded-lg transition flex items-center gap-1 text-sm font-medium ${page >= meta.last_page ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm'}`}>{t('invoices.next')} <ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showForm && <InvoiceForm invoice={editingInvoice} onClose={() => setShowForm(false)} onRefresh={fetchInvoices} />}
      {selectedInvoice && <InvoiceDetail invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} onRefresh={fetchInvoices} />}

      {showEmailModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-slideUp">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-indigo-50"><Mail className="w-5 h-5 text-indigo-500" /></div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{t('invoices.send_email')}</h3>
                <p className="text-xs text-gray-500">{emailInvoice?.invoice_number || `#${emailInvoice?.id}`}</p>
              </div>
            </div>

            {emailAddress ? (
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-2">{t('invoices.send_to')}:</p>
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-900">{emailAddress}</span>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-500 mb-4">{t('invoices.email_placeholder')}</p>
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder={t('invoices.email_placeholder')}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm mb-4"
                />
              </>
            )}

            <div className="flex justify-end gap-3">
              <button onClick={() => { setShowEmailModal(false); setEmailInvoice(null); }} className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 text-sm">
                {t('common.cancel')}
              </button>
              <button onClick={handleSendEmailConfirm} disabled={sendingEmail || !emailAddress} className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium flex items-center gap-2">
                {sendingEmail ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                {t('invoices.send')}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-slideUp { animation: slideUp 0.4s ease-out; }
      `}</style>
    </div>
  );
}
