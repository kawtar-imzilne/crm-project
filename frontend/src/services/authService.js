import api from './api';

export default {
  forgotPassword(email) {
    return api.post('/auth/forgot-password', { email });
  },

  resetPassword({ email, token, password, password_confirmation }) {
    return api.post('/auth/reset-password', { email, token, password, password_confirmation });
  },

  verifyEmail(token, email) {
    return api.post('/auth/verify-email', { token, email });
  },

  resendVerification(email) {
    return api.post('/auth/resend-verification', { email });
  },
};
