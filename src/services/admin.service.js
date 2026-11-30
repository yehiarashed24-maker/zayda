import { apiRequest, buildQueryString } from './api';

export const adminService = {
  getStats: () => apiRequest('/admin/stats'),
  listUsers: (params) => apiRequest(`/admin/users${buildQueryString(params)}`),
  updateUser: (id, payload) => apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: payload }),
  listApplications: (params) =>
    apiRequest(`/admin/merchants/applications${buildQueryString(params)}`),
  reviewApplication: (storeId, payload) =>
    apiRequest(`/admin/merchants/applications/${storeId}`, { method: 'PATCH', body: payload }),
  listOrders: (params) => apiRequest(`/admin/orders${buildQueryString(params)}`),
  assignDelivery: (orderId, deliveryPersonId) =>
    apiRequest(`/admin/orders/${orderId}/assign-delivery`, {
      method: 'PATCH',
      body: { deliveryPersonId },
    }),
  getSettings: () => apiRequest('/admin/settings'),
  updateSettings: (payload) => apiRequest('/admin/settings', { method: 'PATCH', body: payload }),
};
