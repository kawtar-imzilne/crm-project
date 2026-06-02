import React, { useState, useRef } from 'react';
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
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  UserCircle,
  Shield,
  Clock,
  Globe,
  Zap
} from 'lucide-react';

const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { label: 'Faible', color: 'bg-red-500', text: 'text-red-500', width: '20%' };
  if (score <= 2) return { label: 'Moyen', color: 'bg-orange-500', text: 'text-orange-500', width: '40%' };
  if (score <= 3) return { label: 'Bien', color: 'bg-yellow-500', text: 'text-yellow-500', width: '60%' };
  if (score <= 4) return { label: 'Fort', color: 'bg-lime-500', text: 'text-lime-500', width: '80%' };
  return { label: 'Très fort', color: 'bg-emerald-500', text: 'text-emerald-500', width: '100%' };
};

const drawerVariants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: { type: 'spring', damping: 25, stiffness: 250 }
  },
  exit: {
    x: '100%',
    transition: { type: 'spring', damping: 25, stiffness: 250 }
  }
};

const tabVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 }
};

export default function ProfileDrawer({ isOpen, onClose }) {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
        showToast("L'image ne doit pas dépasser 5MB", 'error');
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
        setAvatarDeleted(false);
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
      setAvatarDeleted(true);
    } catch (error) {
      showToast(error.response?.data?.message || 'Erreur lors de la suppression', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentAvatar = () => {
    if (avatarDeleted) return null;
    if (avatarPreview) return avatarPreview;
    if (user?.avatar_path) return `http://localhost:8000/storage/${user.avatar_path}`;
    return null;
  };

  const passwordStrength = password ? getPasswordStrength(password) : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="fixed inset-y-0 right-0 z-50 flex"
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 shadow-2xl flex flex-col h-full">
              {/* Header */}
              <div className="bg-gradient-to-r from-sky-400 via-sky-500 to-blue-500 px-6 py-5 shrink-0">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Mon Profil</h2>
                      <p className="text-sky-100 text-xs mt-0.5">Gérez vos informations personnelles</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-xl transition-all duration-200"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex gap-1 mt-4">
                  {[
                    { id: 'informations', label: 'Informations', icon: User },
                    { id: 'securite', label: 'Sécurité', icon: Lock }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-white text-sky-600 shadow-sm'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <tab.icon size={15} />
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overscroll-contain">
                <div className="p-6 space-y-6">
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
                        <div className="flex flex-col items-center space-y-4 pb-6 border-b border-gray-100 dark:border-slate-700">
                          <div className="relative group">
                            <div className="relative">
                              {getCurrentAvatar() ? (
                                <img
                                  src={getCurrentAvatar()}
                                  alt="Avatar"
                                  className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg dark:border-slate-800"
                                />
                              ) : (
                                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-sky-100 to-blue-100 border-4 border-white shadow-lg dark:border-slate-800 flex items-center justify-center">
                                  <UserCircle size={64} className="text-sky-500" />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer">
                                <div className="text-white text-center" onClick={() => fileInputRef.current?.click()}>
                                  <Camera size={24} className="mx-auto mb-1" />
                                  <div className="text-xs font-medium">Modifier</div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/gif"
                            onChange={handleAvatarChange}
                            className="hidden"
                            disabled={loading}
                          />
                          <div className="flex gap-2">
                            {(user?.avatar_path || avatarPreview) && (
                              <button
                                type="button"
                                onClick={handleDeleteAvatar}
                                disabled={loading}
                                className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 text-xs font-medium rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                              >
                                <Trash2 size={13} />
                                Supprimer
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 dark:text-slate-500">
                            Informations personnelles
                          </p>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                                <span className="flex items-center gap-1.5">
                                  <User size={13} className="text-sky-400" />
                                  Prénom
                                </span>
                              </label>
                              <input
                                type="text"
                                name="prenom"
                                value={formData.prenom}
                                onChange={handleInputChange}
                                className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                                placeholder="Votre prénom"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                                <span className="flex items-center gap-1.5">
                                  <User size={13} className="text-sky-400" />
                                  Nom
                                </span>
                              </label>
                              <input
                                type="text"
                                name="nom"
                                value={formData.nom}
                                onChange={handleInputChange}
                                className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                                placeholder="Votre nom"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                              <span className="flex items-center gap-1.5">
                                <Mail size={13} className="text-sky-400" />
                                Email
                              </span>
                            </label>
                            <input
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50 dark:bg-slate-800/50 text-sm dark:text-slate-400 outline-none cursor-not-allowed"
                              placeholder="votre@email.com"
                              disabled
                            />
                            <p className="text-[11px] text-gray-400 mt-1 dark:text-slate-500">L'email ne peut pas être modifié</p>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                              <span className="flex items-center gap-1.5">
                                <Phone size={13} className="text-sky-400" />
                                Téléphone
                              </span>
                            </label>
                            <input
                              type="tel"
                              name="telephone"
                              value={formData.telephone}
                              onChange={handleInputChange}
                              className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                              placeholder="+212 6XX XXX XXX"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                              <span className="flex items-center gap-1.5">
                                <MapPin size={13} className="text-sky-400" />
                                Adresse
                              </span>
                            </label>
                            <input
                              type="text"
                              name="adresse"
                              value={formData.adresse}
                              onChange={handleInputChange}
                              className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                              placeholder="Votre adresse"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                                <span className="flex items-center gap-1.5">
                                  <Briefcase size={13} className="text-sky-400" />
                                  Poste
                                </span>
                              </label>
                              <input
                                type="text"
                                name="poste"
                                value={formData.poste}
                                onChange={handleInputChange}
                                className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                                placeholder="Votre poste"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                                <span className="flex items-center gap-1.5">
                                  <Globe size={13} className="text-sky-400" />
                                  Site Web
                                </span>
                              </label>
                              <input
                                type="url"
                                name="siteWeb"
                                value={formData.siteWeb}
                                onChange={handleInputChange}
                                className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                                placeholder="https://..."
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                              <span className="flex items-center gap-1.5">
                                <Calendar size={13} className="text-sky-400" />
                                Bio
                              </span>
                            </label>
                            <textarea
                              name="bio"
                              value={formData.bio}
                              onChange={handleInputChange}
                              rows="3"
                              className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm resize-none dark:bg-slate-800 dark:text-slate-200"
                              placeholder="Parlez-nous un peu de vous..."
                            />
                          </div>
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
                        <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 dark:bg-sky-500/10 dark:border-sky-500/20">
                          <div className="flex items-start gap-3">
                            <Shield size={18} className="text-sky-600 mt-0.5 dark:text-sky-400" />
                            <div>
                              <h3 className="font-medium text-sky-900 text-sm dark:text-sky-300">Sécurité du compte</h3>
                              <p className="text-xs text-sky-700 mt-0.5 dark:text-sky-400">
                                Remplissez les champs ci-dessous pour modifier votre mot de passe. Laissez-les vides pour le conserver.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <Lock size={13} className="text-sky-400" />
                              Nouveau mot de passe
                            </span>
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="••••••••"
                              className="w-full px-3.5 py-2.5 pr-10 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
                            >
                              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>

                          {password && (
                            <div className="mt-2 space-y-1.5">
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((bar) => (
                                  <div
                                    key={bar}
                                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                                      passwordStrength && bar <= (passwordStrength.width === '100%' ? 5 :
                                        passwordStrength.width === '80%' ? 4 :
                                        passwordStrength.width === '60%' ? 3 :
                                        passwordStrength.width === '40%' ? 2 : 1)
                                        ? passwordStrength.color : 'bg-gray-200 dark:bg-slate-700'
                                    }`}
                                  />
                                ))}
                              </div>
                              {passwordStrength && (
                                <p className={`text-xs font-medium ${passwordStrength.text}`}>
                                  {passwordStrength.label}
                                </p>
                              )}
                            </div>
                          )}

                          <p className="text-[11px] text-gray-400 mt-1.5 dark:text-slate-500">Minimum 8 caractères</p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5 dark:text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <CheckCircle size={13} className="text-sky-400" />
                              Confirmer le mot de passe
                            </span>
                          </label>
                          <div className="relative">
                            <input
                              type={showConfirmPassword ? 'text' : 'password'}
                              value={passwordConfirmation}
                              onChange={(e) => setPasswordConfirmation(e.target.value)}
                              placeholder="••••••••"
                              className="w-full px-3.5 py-2.5 pr-10 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
                            >
                              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                          {password && passwordConfirmation && password !== passwordConfirmation && (
                            <p className="text-xs text-red-500 mt-1">Les mots de passe ne correspondent pas</p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </form>

              {/* Footer */}
              <div className="shrink-0 border-t border-gray-200 dark:border-slate-700">
                <div className="px-6 py-3 bg-gray-50/50 dark:bg-slate-800/50">
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={12} className="text-sky-400" />
                      Membre depuis : {user?.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={12} className="text-sky-400" />
                      Dernière connexion : {user?.updated_at ? new Date(user.updated_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="px-6 py-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    className="flex-1 px-4 py-2.5 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <X size={16} />
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-sky-400 to-blue-500 text-white rounded-xl hover:from-sky-500 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-medium shadow-lg shadow-sky-500/25"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Enregistrer
                      </>
                    )}
                  </button>
                </div>
              </div>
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
