import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import profileService from '../services/profileService';
import { Toast } from './Toast';
import { 
  X, 
  Camera, 
  User, 
  Lock, 
  Save, 
  Trash2,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  Globe,
  AlertCircle,
  CheckCircle,
  Upload,
  ImageIcon,
  UserCircle
} from 'lucide-react';

export default function ProfileSettingsModal({ isOpen, onClose }) {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    adresse: user?.adresse || '',
    poste: user?.poste || '',
    bio: user?.bio || '',
    siteWeb: user?.siteWeb || ''
  });
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('informations');
  const [avatarDeleted, setAvatarDeleted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('L\'image ne doit pas dépasser 5MB', 'error');
        return;
      }
      if (!file.type.startsWith('image/')) {
        showToast('Veuillez sélectionner une image valide', 'error');
        return;
      }
      setAvatar(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatarPreview(event.target.result);
        setAvatarDeleted(false); // Reset deleted state when new avatar is selected
      };
      reader.readAsDataURL(file);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Update profile info
      if (Object.values(formData).some(value => value !== '') || password) {
        const response = await profileService.updateProfile({
          ...formData,
          password: password || undefined,
          password_confirmation: passwordConfirmation || undefined,
        });
        updateUser(response.data.user);
        showToast('Profil mis à jour avec succès', 'success');
        setPassword('');
        setPasswordConfirmation('');
      }

      // Upload avatar if selected
      if (avatar) {
        const formDataUpload = new FormData();
        formDataUpload.append('avatar', avatar);
        const response = await profileService.uploadAvatar(formDataUpload);
        updateUser(response.data.user);
        showToast('Avatar mis à jour avec succès', 'success');
        setAvatar(null);
        setAvatarPreview(null);
        setAvatarDeleted(false);
      }

      setTimeout(() => {
        if (!loading) onClose();
      }, 1500);
    } catch (error) {
      showToast(error.response?.data?.message || 'Erreur lors de la mise à jour', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    try {
      setLoading(true);
      const response = await profileService.deleteAvatar();
      updateUser(response.data.user);
      showToast('Avatar supprimé avec succès', 'success');
      setAvatarPreview(null);
      setAvatar(null);
      setAvatarDeleted(true); // Set deleted state to true to show default icon
    } catch (error) {
      showToast(error.response?.data?.message || 'Erreur lors de la suppression', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Function to get current avatar display
  const getCurrentAvatar = () => {
    // If avatar was just deleted, show default icon
    if (avatarDeleted) {
      return null;
    }
    
    // If there's a preview (new avatar selected)
    if (avatarPreview) {
      return avatarPreview;
    }
    
    // If user has avatar in database
    if (user?.avatar_path) {
      return `http://localhost:8000/storage/${user.avatar_path}`;
    }
    
    // Default: return null to show icon
    return null;
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0 },
  };

  const tabVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
          />

          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header avec gradient amélioré */}
              <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-5 rounded-t-2xl sticky top-0 z-10">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Paramètres du Profil</h2>
                    <p className="text-blue-100 text-sm mt-1">Gérez vos informations personnelles</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-xl transition-all duration-200"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mt-4 border-b border-blue-500">
                  {[
                    { id: 'informations', label: 'Informations', icon: User },
                    { id: 'securite', label: 'Sécurité', icon: Lock }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-t-lg transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-white text-blue-600 font-medium'
                          : 'text-white hover:bg-blue-600'
                      }`}
                    >
                      <tab.icon size={16} />
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <AnimatePresence mode="wait">
                  {activeTab === 'informations' && (
                    <motion.div
                      key="informations"
                      variants={tabVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      {/* Avatar Section */}
                      <div className="flex flex-col items-center space-y-4 pb-4 border-b">
                        <div className="relative group">
                          <div className="relative">
                            {getCurrentAvatar() ? (
                              <img
                                src={getCurrentAvatar()}
                                alt="Avatar"
                                className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg"
                              />
                            ) : (
                              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 border-4 border-white shadow-lg flex items-center justify-center">
                                <UserCircle size={64} className="text-blue-600" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer">
                              <label className="cursor-pointer text-white text-center">
                                <Camera size={24} className="mx-auto mb-1" />
                                <div className="text-xs">Modifier</div>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleAvatarChange}
                                  className="hidden"
                                  disabled={loading}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {(user?.avatar_path || avatarPreview) && (
                            <button
                              type="button"
                              onClick={handleDeleteAvatar}
                              disabled={loading}
                              className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 text-sm rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                              Supprimer l'avatar
                            </button>
                          )}
                        </div>
                        {avatarDeleted && !user?.avatar_path && (
                          <p className="text-xs text-gray-500">
                            Aucun avatar défini. Cliquez sur l'icône appareil photo pour en ajouter un.
                          </p>
                        )}
                      </div>

                      {/* Informations Personnelles */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <User size={14} className="text-gray-400" />
                            Prénom
                          </label>
                          <input
                            type="text"
                            name="prenom"
                            value={formData.prenom}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="Votre prénom"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <User size={14} className="text-gray-400" />
                            Nom
                          </label>
                          <input
                            type="text"
                            name="nom"
                            value={formData.nom}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="Votre nom"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Mail size={14} className="text-gray-400" />
                          Email
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-gray-50"
                          placeholder="votre@email.com"
                          disabled
                        />
                        <p className="text-xs text-gray-500 mt-1">L'email ne peut pas être modifié</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Phone size={14} className="text-gray-400" />
                          Téléphone
                        </label>
                        <input
                          type="tel"
                          name="telephone"
                          value={formData.telephone}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="+212 6XX XXX XXX"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <MapPin size={14} className="text-gray-400" />
                          Adresse
                        </label>
                        <input
                          type="text"
                          name="adresse"
                          value={formData.adresse}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Votre adresse"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <Briefcase size={14} className="text-gray-400" />
                            Poste
                          </label>
                          <input
                            type="text"
                            name="poste"
                            value={formData.poste}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="Votre poste"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <Globe size={14} className="text-gray-400" />
                            Site Web
                          </label>
                          <input
                            type="url"
                            name="siteWeb"
                            value={formData.siteWeb}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="https://..."
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Calendar size={14} className="text-gray-400" />
                          Bio
                        </label>
                        <textarea
                          name="bio"
                          value={formData.bio}
                          onChange={handleInputChange}
                          rows="3"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                          placeholder="Parlez-nous un peu de vous..."
                        />
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'securite' && (
                    <motion.div
                      key="securite"
                      variants={tabVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <AlertCircle size={20} className="text-blue-600 mt-0.5" />
                          <div>
                            <h3 className="font-medium text-blue-900">Sécurité du compte</h3>
                            <p className="text-sm text-blue-700 mt-1">
                              Pour modifier votre mot de passe, veuillez remplir les champs ci-dessous. 
                              Laissez-les vides pour conserver votre mot de passe actuel.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Lock size={14} className="text-gray-400" />
                          Nouveau mot de passe
                        </label>
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                        <p className="text-xs text-gray-500 mt-1">Minimum 8 caractères</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <CheckCircle size={14} className="text-gray-400" />
                          Confirmer le mot de passe
                        </label>
                        <input
                          type="password"
                          value={passwordConfirmation}
                          onChange={(e) => setPasswordConfirmation(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                        {password && passwordConfirmation && password !== passwordConfirmation && (
                          <p className="text-xs text-red-500 mt-1">Les mots de passe ne correspondent pas</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <X size={16} />
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Enregistrer les modifications
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type}
          icon={toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        />
      )}
    </AnimatePresence>
  );
}