import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import profileService from '../services/profileService';
import { Toast } from './Toast';
import { 
  X, 
  User, 
  Lock, 
  Save, 
  Trash2,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle,
  UserCircle,
  Upload
} from 'lucide-react';

export default function ProfileSettingsModal({ isOpen, onClose }) {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    telephone: user?.telephone || '',
  });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [avatarDeleted, setAvatarDeleted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('L\'image ne doit pas dépasser 2MB', 'error');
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

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await profileService.updateProfile({
        nom: formData.nom,
        prenom: formData.prenom,
        telephone: formData.telephone,
      });
      updateUser(response.data.user);
      showToast('Informations mises à jour avec succès', 'success');

      if (avatar) {
        const formDataUpload = new FormData();
        formDataUpload.append('avatar', avatar);
        const avatarResponse = await profileService.uploadAvatar(formDataUpload);
        updateUser(avatarResponse.data.user);
        showToast('Photo de profil mise à jour', 'success');
        setAvatar(null);
        setAvatarPreview(null);
        setAvatarDeleted(false);
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Erreur lors de la mise à jour', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (newPassword !== newPasswordConfirmation) {
      showToast('Les mots de passe ne correspondent pas', 'error');
      return;
    }
    
    if (newPassword.length < 8) {
      showToast('Le mot de passe doit contenir au moins 8 caractères', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await profileService.updatePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: newPasswordConfirmation,
      });
      updateUser(response.data.user);
      showToast('Mot de passe changé avec succès', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirmation('');
    } catch (error) {
      showToast(error.response?.data?.message || 'Erreur lors du changement', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    try {
      setLoading(true);
      const response = await profileService.deleteAvatar();
      updateUser(response.data.user);
      showToast('Photo supprimée avec succès', 'success');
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
    if (user?.avatar_path) {
      return `http://localhost:8000/storage/${user.avatar_path}`;
    }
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
  className="fixed top-0 right-0 h-screen w-[420px] bg-white shadow-2xl z-50 overflow-y-auto"
  initial={{ x: 500 }}
  animate={{ x: 0 }}
  exit={{ x: 500 }}
  transition={{ duration: 0.3 }}
>
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-5 rounded-t-2xl sticky top-0 z-10">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Mon Profil</h2>
                    <p className="text-blue-100 text-sm mt-1">Gérez vos informations personnelles</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-xl transition-all duration-200"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                
                {/* Photo + Nom */}
                <div className="flex items-start gap-4 pb-4 border-b border-gray-100">
                  <div className="relative group">
                    {getCurrentAvatar() ? (
                      <img
                        src={getCurrentAvatar()}
                        alt="Avatar"
                        className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 border-2 border-white shadow-md flex items-center justify-center">
                        <UserCircle size={36} className="text-blue-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {user?.prenom} {user?.nom}
                    </h3>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                  </div>
                </div>

                {/* Informations */}
                <div>
                  <h3 className="text-md font-semibold text-gray-800 mb-4">Informations</h3>
                  <form onSubmit={handleProfileSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                      <div className="flex gap-2">
                        <input type="text" name="prenom" value={formData.prenom} onChange={handleInputChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Prénom" />
                        <input type="text" name="nom" value={formData.nom} onChange={handleInputChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Nom" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input type="email" value={user?.email || ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500" disabled />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                      <input type="tel" name="telephone" value={formData.telephone} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="+212 6 12 34 56 78" />
                    </div>
                    <button type="submit" disabled={loading} className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 flex items-center justify-center gap-2">
                      {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> Enregistrer les modifications</>}
                    </button>
                  </form>
                </div>

                {/* Photo de profil upload */}
                <div className="pt-2 pb-4 border-t border-gray-100">
                  <h3 className="text-md font-semibold text-gray-800 mb-3">Photo de profil</h3>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      {getCurrentAvatar() ? (
                        <img src={getCurrentAvatar()} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-2 border-gray-200" />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center">
                          <UserCircle size={40} className="text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <label className="cursor-pointer">
                        <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 inline-flex">
                          <Upload size={16} /> Choisir une image
                        </div>
                        <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={loading} />
                      </label>
                      {(user?.avatar_path || avatarPreview) && (
                        <button type="button" onClick={handleDeleteAvatar} className="ml-2 text-sm text-red-500 hover:text-red-700">
                          <Trash2 size={16} className="inline mr-1" /> Supprimer
                        </button>
                      )}
                      <p className="text-xs text-gray-400 mt-2">PNG, JPG ou GIF. Max 2MB</p>
                    </div>
                  </div>
                </div>

                {/* Mot de passe */}
                <div className="pt-2">
                  <h3 className="text-md font-semibold text-gray-800 mb-4">Mot de passe</h3>
                  <form onSubmit={handlePasswordSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe actuel</label>
                      <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Entrez votre mot de passe actuel" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                      <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Entrez votre nouveau mot de passe" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le nouveau mot de passe</label>
                      <input type="password" value={newPasswordConfirmation} onChange={(e) => setNewPasswordConfirmation(e.target.value)} placeholder="Confirmez votre nouveau mot de passe" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
                      {newPassword && newPasswordConfirmation && newPassword !== newPasswordConfirmation && <p className="text-xs text-red-500 mt-1">Les mots de passe ne correspondent pas</p>}
                    </div>
                    <button type="submit" disabled={loading} className="w-full px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:opacity-50 flex items-center justify-center gap-2">
                      {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Lock size={16} /> Changer le mot de passe</>}
                    </button>
                  </form>
                </div>

              </div>
            </div>
          </motion.div>
        </>
      )}
      {toast && <Toast message={toast.message} type={toast.type} icon={toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />} />}
    </AnimatePresence>
  );
}