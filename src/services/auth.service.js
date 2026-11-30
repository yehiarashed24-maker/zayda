import { apiRequest } from './api';

export const authService = {
  loginWithGoogle: (idToken) =>
    apiRequest('/auth/google', { method: 'POST', body: { idToken } }),
  loginAsDemoRole: (role, authScope = 'user') =>
    apiRequest('/auth/demo-login', { method: 'POST', body: { role }, authScope }),
  loginAsCourier: ({ phone, courierCode }) =>
    apiRequest('/auth/courier-login', {
      method: 'POST',
      body: { phone, courierCode },
      authScope: 'courier',
    }),
  getMe: () => apiRequest('/auth/me'),
  getCourierMe: () => apiRequest('/auth/me', { authScope: 'courier' }),
  updateMe: (payload) => apiRequest('/auth/me', { method: 'PATCH', body: payload }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  logoutCourier: () => apiRequest('/auth/logout', { method: 'POST', authScope: 'courier' }),
};
