import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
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
  const { t } = useSettings();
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
        showToast(t('validation.file_size'), 'error');
        return;
      }
      if (!file.type.startsWith('image/')) {
        showToast(t('validation.file_type'), 'error');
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
      showToast(t('profile_drawer.profile_updated'), 'success');

      if (avatar) {
        const formDataUpload = new FormData();
        formDataUpload.append('avatar', avatar);
        const avatarResponse = await profileService.uploadAvatar(formDataUpload);
        updateUser(avatarResponse.data.user);
        showToast(t('profile_drawer.avatar_updated'), 'success');
        setAvatar(null);
        setAvatarPreview(null);
        setAvatarDeleted(false);
      }
    } catch (error) {
      showToast(error.response?.data?.message || t('profile_drawer.update_error'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (newPassword !== newPasswordConfirmation) {
      showToast(t('validation.password_mismatch'), 'error');
      return;
    }
    
    if (newPassword.length < 8) {
      showToast(t('profile.password_short'), 'error');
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
      showToast(t('profile_drawer.password_updated'), 'success');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirmation('');
    } catch (error) {
      showToast(error.response?.data?.message || t('profile_drawer.password_error'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    try {
      setLoading(true);
      const response = await profileService.deleteAvatar();
      updateUser(response.data.user);
      showToast(t('profile_drawer.avatar_deleted'), 'success');
      setAvatarPreview(null);
      setAvatar(null);
      setAvatarDeleted(true);
    } catch (error) {
      showToast(error.response?.data?.message || t('profile_drawer.avatar_delete_error'), 'error');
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
                    <h2 className="text-2xl font-bold text-white">{t('profile.title')}</h2>
                    <p className="text-blue-100 text-sm mt-1">{t('profile_drawer.manage_info')}</p>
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
                  <h3 className="text-md font-semibold text-gray-800 mb-4">{t('profile_drawer.general')}</h3>
                  <form onSubmit={handleProfileSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('profile_drawer.full_name')}</label>
                      <div className="flex gap-2">
                        <input type="text" name="prenom" value={formData.prenom} onChange={handleInputChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder={t('profile_drawer.firstname_placeholder')} />
                        <input type="text" name="nom" value={formData.nom} onChange={handleInputChange} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder={t('profile_drawer.lastname_placeholder')} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('common.email')}</label>
                      <input type="email" value={user?.email || ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500" disabled />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('common.phone')}</label>
                      <input type="tel" name="telephone" value={formData.telephone} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder={t('profile_drawer.phone_placeholder')} />
                    </div>
                    <button type="submit" disabled={loading} className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 flex items-center justify-center gap-2">
                      {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save size={16} /> {t('profile_drawer.save_changes')}</>}
                    </button>
                  </form>
                </div>

                {/* Photo de profil upload */}
                <div className="pt-2 pb-4 border-t border-gray-100">
                  <h3 className="text-md font-semibold text-gray-800 mb-3">{t('profile.avatar')}</h3>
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
                          <Upload size={16} /> {t('profile_drawer.avatar_upload')}
                        </div>
                        <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={loading} />
                      </label>
                      {(user?.avatar_path || avatarPreview) && (
                        <button type="button" onClick={handleDeleteAvatar} className="ml-2 text-sm text-red-500 hover:text-red-700">
                          <Trash2 size={16} className="inline mr-1" /> {t('profile_drawer.avatar_delete')}
                        </button>
                      )}
                      <p className="text-xs text-gray-400 mt-2">{t('profile_drawer.avatar_format_hint')}</p>
                    </div>
                  </div>
                </div>

                {/* Mot de passe */}
                <div className="pt-2">
                  <h3 className="text-md font-semibold text-gray-800 mb-4">{t('profile.password_change')}</h3>
                  <form onSubmit={handlePasswordSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('profile_drawer.current_password')}</label>
                      <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder={t('profile_drawer.current_password_placeholder')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('profile_drawer.new_password')}</label>
                      <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder={t('profile_drawer.new_password_placeholder')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('profile_drawer.confirm_password')}</label>
                      <input type="password" value={newPasswordConfirmation} onChange={(e) => setNewPasswordConfirmation(e.target.value)} placeholder={t('profile_drawer.confirm_password_placeholder')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
                      {newPassword && newPasswordConfirmation && newPassword !== newPasswordConfirmation && <p className="text-xs text-red-500 mt-1">{t('validation.password_mismatch')}</p>}
                    </div>
                    <button type="submit" disabled={loading} className="w-full px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:opacity-50 flex items-center justify-center gap-2">
                      {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Lock size={16} /> {t('profile.password_change')}</>}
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