import { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { getProducts, deleteProduct, updateProduct } from '../../services/productService';
import PermissionGuard from "../../components/PermissionGuard";
import { 
  Plus, Search, X, Edit2, Trash2, Package, RefreshCw, 
  FolderKanban, TrendingUp, DollarSign, Box, AlertCircle, Image 
} from 'lucide-react';
import ProductForm from './ProductForm';

export default function Products() {
  const { t, formatCurrency } = useSettings();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ type: '', billing_type: '', status: '' });
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [stats, setStats] = useState({ total: 0, totalValue: 0, avgPrice: 0 });
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      const data = res.data.data || res.data;
      setProducts(data);
      const total = data.length;
      const totalValue = data.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
      const avgPrice = total > 0 ? totalValue / total : 0;
      setStats({ total, totalValue, avgPrice });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = async (id, updates) => {
    setProducts((prev) => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    try {
      await updateProduct(id, updates);
    } catch (err) {
      console.error(t('products.save_error'), err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm(t('products.delete_confirm'))) {
      await deleteProduct(id);
      fetchProducts();
    }
  };

  const openImageModal = (imageUrl, productName) => {
    setSelectedImage({ url: imageUrl, name: productName });
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  const filteredProducts = products.filter(p => {
    const searchMatch = p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase());
    const typeMatch = !filters.type || p.type === filters.type;
    const billingMatch = !filters.billing_type || p.billing_type === filters.billing_type;
    const statusMatch = !filters.status || p.status === filters.status;
    return searchMatch && typeMatch && billingMatch && statusMatch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          {/* En-tête avec statistiques */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
                  {t('products.title')}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">{t('products.subtitle')}</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={fetchProducts} className="p-2.5 rounded-xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <PermissionGuard action="create">
                  <button
                    onClick={() => { setEditingProduct(null); setShowForm(true); }}
                    className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                    {t('products.new_product')}
                  </button>
                </PermissionGuard>
              </div>
            </div>

            {/* Cartes statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('products.total_products')}</p>
                    <p className="text-3xl font-bold text-slate-800 dark:text-slate-200 mt-1">{stats.total}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{t('products.in_catalog')}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('products.total_value')}</p>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(stats.totalValue)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{t('products.sum_prices')}</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('products.avg_price')}</p>
                    <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">{formatCurrency(stats.avgPrice)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{t('products.per_product')}</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barre de recherche */}
          <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder={t('products.search_placeholder_list')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder-slate-500"
                  />
                </div>
                <div className="flex items-center gap-3 flex-wrap lg:hidden">
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/50 text-sm dark:bg-slate-800 dark:text-slate-300"
                  >
                    <option value="">{t('products.all_types')}</option>
                    <option value="product">{t('products.type_product')}</option>
                    <option value="service">{t('products.type_service')}</option>
                  </select>
                  <select
                    value={filters.billing_type}
                    onChange={(e) => setFilters({ ...filters, billing_type: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/50 text-sm dark:bg-slate-800 dark:text-slate-300"
                  >
                    <option value="">{t('products.all_billing')}</option>
                    <option value="one_time">{t('products.billing_one_time')}</option>
                    <option value="monthly">{t('products.billing_monthly')}</option>
                    <option value="annual">{t('products.billing_annual')}</option>
                  </select>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/50 text-sm dark:bg-slate-800 dark:text-slate-300"
                  >
                    <option value="">{t('products.all_statuses')}</option>
                    <option value="active">{t('products.status_active')}</option>
                    <option value="inactive">{t('products.status_inactive')}</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 flex-wrap hidden lg:flex">
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/50 text-sm dark:bg-slate-800 dark:text-slate-300"
                  >
                    <option value="">{t('products.all_types')}</option>
                    <option value="product">{t('products.type_product')}</option>
                    <option value="service">{t('products.type_service')}</option>
                  </select>
                  <select
                    value={filters.billing_type}
                    onChange={(e) => setFilters({ ...filters, billing_type: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/50 text-sm dark:bg-slate-800 dark:text-slate-300"
                  >
                    <option value="">{t('products.all_billing')}</option>
                    <option value="one_time">{t('products.billing_one_time')}</option>
                    <option value="monthly">{t('products.billing_monthly')}</option>
                    <option value="annual">{t('products.billing_annual')}</option>
                  </select>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/50 text-sm dark:bg-slate-800 dark:text-slate-300"
                  >
                    <option value="">{t('products.all_statuses')}</option>
                    <option value="active">{t('products.status_active')}</option>
                    <option value="inactive">{t('products.status_inactive')}</option>
                  </select>
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium transition flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t('common.reset')}
                    </button>
                  )}
                  {(filters.type || filters.billing_type || filters.status) && (
                    <button
                      onClick={() => setFilters({ type: '', billing_type: '', status: '' })}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium transition flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t('products.clear_filters')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tableau des produits */}
          <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700/50 flex items-center justify-between bg-slate-50/30 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {t('products.count').replace('{count}', filteredProducts.length)}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('products.image')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('products.product')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('products.type')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('products.billing_type')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('products.status')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('products.description')}</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('products.price')}</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-10 h-10">
                            <div className="w-10 h-10 border-3 border-slate-200 dark:border-slate-700/50 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                          </div>
                          <span className="text-sm text-slate-500 dark:text-slate-400">{t('common.loading')}</span>
                        </div>
                       </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800/40 flex items-center justify-center">
                            <Package className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{t('products.no_products')}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('products.add_first')}</p>
                          </div>
                          <PermissionGuard action="create"><button onClick={() => { setEditingProduct(null); setShowForm(true); }} className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors">{t('products.create_product')}</button></PermissionGuard>
                        </div>
                       </td>
                    </tr>
                  ) : (
                    filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors duration-150 group">
                        <td className="px-6 py-4">
                          {prod.image_url ? (
                            <img 
                              src={prod.image_url} 
                              alt={prod.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700/50 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                              onClick={() => openImageModal(prod.image_url, prod.name)}
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                              <Image className="w-6 h-6 text-gray-400 dark:text-slate-500" />
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{prod.name}</p>
                              <p className="text-xs text-slate-400 dark:text-slate-500">ID: #{prod.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${
                            prod.type === 'service' ? 'bg-purple-50 text-purple-700 ring-1 ring-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:ring-purple-700/50' : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-700/50'
                          }`}>
                            {prod.type === 'service' ? t('products.type_service') : t('products.type_product')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600 dark:text-slate-300">{prod.billing_type === 'monthly' ? t('products.billing_monthly') : prod.billing_type === 'annual' ? t('products.billing_annual') : t('products.billing_one_time')}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${
                            prod.status === 'active' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-700/50' : 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-700/50'
                          }`}>
                            {prod.status === 'active' ? t('products.status_active') : t('products.status_inactive')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 max-w-xs">{prod.description || '—'}</p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-bold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/60 dark:text-emerald-200 dark:ring-emerald-700">
                            {formatCurrency(prod.price)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <PermissionGuard action="edit"><button
                              onClick={() => { setEditingProduct(prod); setShowForm(true); }}
                              className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200"
                              title={t('common.edit')}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button></PermissionGuard>
                            <PermissionGuard action="delete"><button
                              onClick={() => handleDelete(prod.id)}
                              className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                              title={t('common.delete')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button></PermissionGuard>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {showForm && <ProductForm product={editingProduct} onClose={() => setShowForm(false)} onRefresh={fetchProducts} />}
      
      {/* Modal d'image */}
      {selectedImage && (
  <div
    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    onClick={closeImageModal}
  >
    <div
      className="relative max-w-5xl w-auto max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 animate-in fade-in zoom-in"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-blue-600 dark:bg-blue-700 px-6 py-4 flex items-center justify-between">
        <h3 className="text-white text-xl font-semibold tracking-tight">
          {selectedImage.name}
        </h3>
        <button
          onClick={closeImageModal}
          className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-all duration-200"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 flex items-center justify-center bg-white dark:bg-slate-900">
        <img
          src={selectedImage.url}
          alt={selectedImage.name}
          className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-md"
        />
      </div>

      <div className="px-6 py-2 text-right text-xs text-gray-400 dark:text-slate-500 border-t border-gray-100 dark:border-slate-700/50">
        {t('common.click_close')}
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
