import { apiRequest, buildQueryString } from './api';

export const productService = {
  list: (params) => apiRequest(`/products${buildQueryString(params)}`),
  featured: () => apiRequest('/products/featured'),
  surplus: (params) => apiRequest(`/products/surplus${buildQueryString(params)}`),
  nearExpiry: (params) => apiRequest(`/products/near-expiry${buildQueryString(params)}`),
  getById: (id) => apiRequest(`/products/${id}`),
};
