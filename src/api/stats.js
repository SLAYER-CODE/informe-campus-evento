import apiClient from './client.js';

export async function getStats() {
  const { data } = await apiClient.get('/stats');
  return data;
}

export async function listEnrollments(params = {}) {
  const { data } = await apiClient.get('/enrollments', { params });
  return data;
}
