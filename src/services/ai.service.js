import { apiRequest } from './api';

export const aiService = {
  chat: (message, history = []) =>
    apiRequest('/ai/chat', { method: 'POST', body: { message, history } }),
};
