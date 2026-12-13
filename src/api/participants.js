import apiClient from './client.js';

export async function listParticipants(params = {}) {
  const { data } = await apiClient.get('/participants', { params });
  return data;
}

export async function getParticipant(id) {
  const { data } = await apiClient.get(`/participants/${id}`);
  return data;
}

export async function createParticipant(payload) {
  const { data } = await apiClient.post('/participants', payload);
  return data;
}

export async function updateParticipant(id, payload) {
  const { data } = await apiClient.put(`/participants/${id}`, payload);
  return data;
}

export async function deleteParticipant(id) {
  await apiClient.delete(`/participants/${id}`);
}
