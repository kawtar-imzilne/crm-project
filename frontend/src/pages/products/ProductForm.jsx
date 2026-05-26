import { useState } from 'react';
import { createProduct, updateProduct } from '../../services/productService';
import { Package, CheckCircle, AlertCircle, X, Upload, Image as ImageIcon, Trash2 } from 'lucide-react';

export default function ProductForm({ product, onClose, onRefresh }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    price: product?.price || '',
    description: product?.description || '',
    image: null  // Pour le fichier image
  });
  const [imagePreview, setImagePreview] = useState(product?.image_url || '');
  const [removeImageFlag, setRemoveImageFlag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const isEditing = !!product;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validation du type et taille
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
      const maxSize = 2 * 1024 * 1024; // 2MB
      
      if (!allowedTypes.includes(file.type)) {
        setErrors({ ...errors, image: 'Format non supporté (JPEG, PNG, WEBP uniquement)' });
        return;
      }
      
      if (file.size > maxSize) {
        setErrors({ ...errors, image: 'Image trop volumineuse (max 2MB)' });
        return;
      }
      
      setForm({ ...form, image: file });
      setImagePreview(URL.createObjectURL(file));
      setRemoveImageFlag(false);
      if (errors.image) setErrors({ ...errors, image: '' });
    }
  };

  const removeImage = () => {
    setForm({ ...form, image: null });
    setImagePreview('');
    if (isEditing) {
      setRemoveImageFlag(true);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Nom du produit requis';
    if (!form.price || form.price <= 0) newErrors.price = 'Prix valide requis';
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
      // Créer FormData pour l'upload d'image
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('price', form.price);
      formData.append('description', form.description || '');
      
      if (form.image) {
        formData.append('image', form.image);
      } else if (isEditing && removeImageFlag) {
        formData.append('remove_image', '1');
      }
      
      if (isEditing && product) {
        formData.append('_method', 'PUT');
        await updateProduct(product.id, formData);
      } else {
        await createProduct(formData);
      }
      
      setSuccess(true);
      setTimeout(() => {
        onRefresh();
        onClose();
      }, 1500);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Erreur lors de l\'enregistrement' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Package className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEditing ? 'Modifier le produit' : 'Nouveau produit'}
              </h2>
              <p className="text-xs text-gray-500">
                {isEditing ? 'Mettre à jour les informations' : 'Ajouter un produit ou forfait'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition text-gray-600">
            <X size={18} />
          </button>
        </div>

        {/* Success message */}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn">
            <CheckCircle className="text-green-500" size={20} />
            <span className="text-green-700 font-medium">
              Produit {isEditing ? 'modifié' : 'créé'} avec succès ✓
            </span>
          </div>
        )}

        {/* Error message */}
        {errors.submit && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3">
            <AlertCircle className="text-red-500" size={20} />
            <span className="text-red-700">{errors.submit}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Upload d'image */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Image du produit
            </label>
            
            {!imagePreview ? (
              <div className={`border-2 border-dashed rounded-xl p-6 text-center transition ${errors.image ? 'border-red-400 bg-red-50' : 'border-gray-300 hover:border-indigo-400 bg-gray-50 hover:bg-indigo-50/20'}`}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer block">
                  <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-700">Cliquez pour uploader</p>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP (max 2MB)</p>
                </label>
              </div>
            ) : (
              <div className="relative group">
                <img 
                  src={imagePreview} 
                  alt="Aperçu" 
                  className="w-full h-48 object-cover rounded-xl border border-gray-200"
                />
                <div className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                  <label htmlFor="image-upload-edit" className="cursor-pointer p-2 bg-white rounded-lg hover:bg-gray-100 transition">
                    <Upload className="w-5 h-5 text-gray-700" />
                  </label>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="p-2 bg-red-500 rounded-lg hover:bg-red-600 transition"
                  >
                    <Trash2 className="w-5 h-5 text-white" />
                  </button>
                </div>
                <input
                  id="image-upload-edit"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>
            )}
            {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
          </div>

          {/* Nom du produit */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Nom du produit <span className="text-red-500">*</span>
            </label>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
              errors.name ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white hover:border-indigo-300'
            }`}>
              <Package className="text-indigo-500 flex-shrink-0" size={18} />
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Ex: Forfait Mensuel Pro"
                className="w-full bg-transparent outline-none text-gray-700 placeholder:text-gray-400"
              />
            </div>
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Prix */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Prix (MAD) <span className="text-red-500">*</span>
            </label>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition ${
              errors.price ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white hover:border-indigo-300'
            }`}>
              <span className="text-gray-500 font-medium">MAD</span>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={handleChange}
                placeholder="299.00"
                className="w-full bg-transparent outline-none text-gray-700 placeholder:text-gray-400"
              />
            </div>
            {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Description (optionnel)</label>
            <textarea
              name="description"
              rows="4"
              value={form.description}
              onChange={handleChange}
              placeholder="Décrivez le produit ou le forfait..."
              className="w-full px-3 py-2 rounded-lg border-2 border-gray-200 focus:border-indigo-400 outline-none transition resize-none"
            />
          </div>

          {/* Boutons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Enregistrement...
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  {isEditing ? 'Modifier' : 'Enregistrer'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
      `}</style>
    </div>
  );
}