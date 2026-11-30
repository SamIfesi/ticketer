// All functions return response.data.data (the payload) on success.
// Errors propagate as-is so the caller (hook / component) can inspect
// error.response.data.message and error.response.data.errors.

import api from './api';

const AuthService = {
  async register({ name, email, password, termsAccepted }) {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
      terms_accepted: termsAccepted,
    });
    return response.data.data; // returns {user, token, message}
  },

  async verifyEmail(otp) {
    const response = await api.post('/auth/verify-email', { otp });
    return response.data; // returns {success, message}
  },

  async resendOtp() {
    const response = await api.post('/auth/resend-otp');
    return response.data; // returns {success, message}
  },

  async login({ email, password }) {
    const response = await api.post('/auth/login', { email, password });
    return response.data.data; // returns {user, token, email_verified, message}
  },

  async logout() {
    try {
      const response = await api.post('/auth/logout');
      return response.data; // returns {success, message}
    } catch {
      return null;
    }
  },

  async me(config = {}) {
    const response = await api.get('/auth/me', config);
    return response.data.data; // returns {user}
  },

  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data; // returns {success, message}
  },

  async verifyForgotOtp({ email, otp }) {
    const response = await api.post('/auth/verify-forgot-otp', { email, otp });
    return response.data.data; // returns {success, message, token}
  },

  async resetPassword({ resetToken, newPassword, confirmPassword }) {
    const response = await api.post('/auth/reset-password', {
      reset_token: resetToken,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    return response.data; // returns {success, message}
  },

  // mode: 'login'    -> must only sign in an EXISTING account (never create one)
  //       'register' -> may create an account, but only with terms_accepted
  async googleAuth(idToken, { mode = 'login', termsAccepted = false } = {}) {
    const response = await api.post('/auth/callback/google', {
      id_token: idToken,
      mode,
      terms_accepted: termsAccepted,
    });
    return response.data.data; // returns {user, token, email_verified:true}
  },
};

export default AuthService;
