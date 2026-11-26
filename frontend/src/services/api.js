import axios from 'axios';
const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || '/api' });
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('nc_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
export default api;
