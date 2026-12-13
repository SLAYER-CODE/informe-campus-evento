import apiClient from './client.js';

export async function listEvents(params = {}) {
  const { data } = await apiClient.get('/events', { params });
  return data;
}

export async function getEvent(id) {
  const { data } = await apiClient.get(`/events/${id}`);
  return data;
}

export async function createEvent(payload) {
  const { data } = await apiClient.post('/events', payload);
  return data;
}

export async function updateEvent(id, payload) {
  const { data } = await apiClient.put(`/events/${id}`, payload);
  return data;
}

export async function deleteEvent(id) {
  await apiClient.delete(`/events/${id}`);
}

export async function getEventParticipants(id) {
  const { data } = await apiClient.get(`/events/${id}/participants`);
  return data;
}

export async function enrollParticipant(eventId, participantId) {
  const { data } = await apiClient.post('/enrollments', { eventId, participantId });
  return data;
}

export async function removeEnrollment(enrollmentId) {
  await apiClient.delete(`/enrollments/${enrollmentId}`);
}
