import api from './api';
export const register = (d) => api.post('/auth/register', d).then(r => r.data);
export const login = (d) => api.post('/auth/login', d).then(r => r.data);
export const getMe = () => api.get('/auth/me').then(r => r.data);
export const updateMe = (d) => api.put('/auth/me', d).then(r => r.data);
