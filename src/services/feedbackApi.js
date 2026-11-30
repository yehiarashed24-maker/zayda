import { apiRequest } from './api';

export async function submitFeedback(payload) {
  return apiRequest('/feedback', {
    method: 'POST',
    body: payload,
  });
}
