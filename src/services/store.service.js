import { apiRequest, buildQueryString } from './api';

export const storeService = {
  list: (params) => apiRequest(`/stores${buildQueryString(params)}`),
  getById: (id) => apiRequest(`/stores/${id}`),
  getProducts: (id) => apiRequest(`/stores/${id}/products`),
};
