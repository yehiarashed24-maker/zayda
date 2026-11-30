import { apiRequest } from './api';

export const deliveryService = {
  listOrders: () => apiRequest('/delivery/orders'),
  updateStatus: (orderId, status) =>
    apiRequest(`/delivery/orders/${orderId}/status`, { method: 'PATCH', body: { status } }),
};
