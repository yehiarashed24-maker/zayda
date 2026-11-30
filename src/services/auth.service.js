import { apiRequest } from './api';

export const authService = {
  loginWithGoogle: (idToken) =>
    apiRequest('/auth/google', { method: 'POST', body: { idToken } }),
  loginAsDemoRole: (role) =>
    apiRequest('/auth/demo-login', { method: 'POST', body: { role } }),
  getMe: () => apiRequest('/auth/me'),
  updateMe: (payload) => apiRequest('/auth/me', { method: 'PATCH', body: payload }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
};
