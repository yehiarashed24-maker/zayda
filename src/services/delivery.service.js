import { apiRequest } from './api';

export const deliveryService = {
  listOrders: () => apiRequest('/delivery/orders', { authScope: 'courier' }),
  updateStatus: (orderId, status) =>
    apiRequest(`/delivery/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
      authScope: 'courier',
    }),
};
