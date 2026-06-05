import { useState, useEffect } from 'react';
import { getProducts, deleteProduct, updateProduct } from '../../services/productService';
import { 
  Plus, Search, X, Edit2, Trash2, Package, RefreshCw, 
  FolderKanban, TrendingUp, DollarSign, Box, AlertCircle, Image 
} from 'lucide-react';
import ProductForm from './ProductForm';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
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
      // Calcul des stats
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
    // optimistic update
    setProducts((prev) => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    try {
      await updateProduct(id, updates);
    } catch (err) {
      console.error('Erreur sauvegarde produit:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer ce produit ?')) {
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

  const filteredProducts = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          {/* En-tête avec statistiques */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Produits & Services 
                </h1>
                <p className="text-slate-500 mt-1">Gérez les produits et services d'abonnement</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={fetchProducts} className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setEditingProduct(null); setShowForm(true); }}
                  className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  Nouveau produit
                </button>
              </div>
            </div>

            {/* Cartes statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Total produits</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{stats.total}</p>
                    <p className="text-xs text-slate-500 mt-2">Référencés dans le catalogue</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Valeur totale</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.totalValue} MAD</p>
                    <p className="text-xs text-slate-500 mt-2">Somme des prix unitaires</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Prix moyen</p>
                    <p className="text-3xl font-bold text-indigo-600 mt-1">{stats.avgPrice.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} MAD</p>
                    <p className="text-xs text-slate-500 mt-2">Par produit</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barre de recherche */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un produit (nom, description)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none text-sm"
                  />
                </div>
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium transition flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    Réinitialiser
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tableau des produits avec colonne image */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">
                  {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Image</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Produit</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Catégorie</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">TVA %</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Prix</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-10 h-10">
                            <div className="w-10 h-10 border-3 border-slate-200 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                          </div>
                          <span className="text-sm text-slate-500">Chargement des produits...</span>
                        </div>
                       </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                            <Package className="w-8 h-8 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">Aucun produit trouvé</p>
                            <p className="text-xs text-slate-500 mt-1">Ajoutez votre premier produit</p>
                          </div>
                          <button onClick={() => { setEditingProduct(null); setShowForm(true); }} className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors">
                            + Créer un produit
                          </button>
                        </div>
                       </td>
                    </tr>
                  ) : (
                    filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors duration-150 group">
                        {/* Colonne Image */}
                        <td className="px-6 py-4">
                          {prod.image_url ? (
                            <img 
                              src={prod.image_url} 
                              alt={prod.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                              onClick={() => openImageModal(prod.image_url, prod.name)}
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                              <Image className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </td>
                        
                        {/* Colonne Produit */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{prod.name}</p>
                              <p className="text-xs text-slate-400">ID: #{prod.id}</p>
                            </div>
                          </div>
                        </td>
                        {/* Colonne Catégorie */}
                        <td className="px-6 py-4">
                          <input value={prod.category || ''} onChange={(e) => handleFieldChange(prod.id, { category: e.target.value })} className="px-2 py-1 rounded border text-sm" />
                        </td>
                        {/* Colonne TVA */}
                        <td className="px-6 py-4 text-right">
                          <input type="number" min="0" max="40" step="0.01" value={prod.tax_rate ?? prod.tax ?? 0} onChange={(e) => handleFieldChange(prod.id, { tax_rate: e.target.value })} className="w-20 px-2 py-1 rounded border text-sm text-right" />
                        </td>
                        
                        {/* Colonne Description */}
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-600 line-clamp-2 max-w-xs">{prod.description || '—'}</p>
                        </td>
                        
                        {/* Colonne Prix */}
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-bold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/60 dark:text-emerald-200 dark:ring-emerald-700">
                            {prod.price} MAD
                          </span>
                        </td>
                        
                        {/* Colonne Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => { setEditingProduct(prod); setShowForm(true); }}
                              className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200"
                              title="Modifier"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(prod.id)}
                              className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                              title="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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
      className="relative max-w-5xl w-auto max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 animate-in fade-in zoom-in"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Bandeau titre bleu */}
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

      {/* Zone image : fond blanc, image centrée sans contrainte de taille forcée */}
      <div className="p-6 flex items-center justify-center bg-white">
        <img
          src={selectedImage.url}
          alt={selectedImage.name}
          className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-md"
        />
      </div>

      {/* Optionnel : petit texte d'instruction en bas */}
      <div className="px-6 py-2 text-right text-xs text-gray-400 border-t border-gray-100">
        Cliquez sur X pour fermer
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