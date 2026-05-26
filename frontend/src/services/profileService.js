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

  deleteAvatar() {
    return api.delete('/me/avatar');
  },
};
