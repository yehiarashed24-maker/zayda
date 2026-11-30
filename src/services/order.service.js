import { apiRequest } from './api';

export const orderService = {
  getCheckoutConfig: () => apiRequest('/orders/config/checkout'),
  create: (payload) => apiRequest('/orders', { method: 'POST', body: payload }),
  listMyOrders: () => apiRequest('/orders/my'),
  getById: (id) => apiRequest(`/orders/${id}`),
  cancel: (id) => apiRequest(`/orders/${id}/cancel`, { method: 'PATCH' }),
  submitReview: (payload) => apiRequest('/reviews', { method: 'POST', body: payload }),
};
