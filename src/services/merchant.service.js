import { apiRequest } from './api';

export const merchantService = {
  apply: (payload) => apiRequest('/merchant/application', { method: 'POST', body: payload }),
  getProfile: () => apiRequest('/merchant/profile'),
  updateStore: (payload) => apiRequest('/merchant/store', { method: 'PATCH', body: payload }),
  getDashboard: () => apiRequest('/merchant/dashboard'),
  listProducts: () => apiRequest('/merchant/products'),
  createProduct: (payload) => apiRequest('/merchant/products', { method: 'POST', body: payload }),
  updateProduct: (id, payload) =>
    apiRequest(`/merchant/products/${id}`, { method: 'PATCH', body: payload }),
  deleteProduct: (id) => apiRequest(`/merchant/products/${id}`, { method: 'DELETE' }),
  listOrders: () => apiRequest('/merchant/orders'),
  updateOrderStatus: (id, status) =>
    apiRequest(`/merchant/orders/${id}/status`, { method: 'PATCH', body: { status } }),
  uploadImage: (file, type = 'product') => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest(`/uploads/image?type=${type}`, {
      method: 'POST',
      body: formData,
      isFormData: true,
    });
  },
};
