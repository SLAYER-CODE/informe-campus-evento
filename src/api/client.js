import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export function extractApiError(error) {
  if (error?.response?.data?.errors) {
    const firstMessage = Object.values(error.response.data.errors)[0];
    if (typeof firstMessage === 'string') return firstMessage;
  }
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'La solicitud tardó demasiado. Intente nuevamente.';
  if (!error?.response) return 'No se pudo conectar con el servidor.';
  return 'Ocurrió un error inesperado.';
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    error.userMessage = extractApiError(error);
    return Promise.reject(error);
  },
);

export default apiClient;
