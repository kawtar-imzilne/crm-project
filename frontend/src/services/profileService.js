import api from './api';

export default {
  updateProfile({ nom, prenom, password, password_confirmation }) {
    return api.patch('/me/update', { nom, prenom, password, password_confirmation });
  },

  uploadAvatar(formData) {
    return api.post('/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  updatePassword({ current_password, password, password_confirmation }) {
    return api.patch('/me/update', { current_password, password, password_confirmation });
  },

  deleteAvatar() {
    return api.delete('/me/avatar');
  },
};
