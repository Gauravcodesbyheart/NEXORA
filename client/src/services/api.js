import axios from 'axios';

// VITE_API_URL lets the built client talk to a separately hosted API
// (e.g. VITE_API_URL=https://nexora-api.onrender.com/api/v1).
// Leave it unset for local development, where Vite proxies /api to the server.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexora_token');
  const orgId = localStorage.getItem('nexora_org_id');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (orgId) config.headers['x-organization-id'] = orgId;
  return config;
});

export default api;
