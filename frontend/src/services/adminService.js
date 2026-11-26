import api from './api';
export const getStats = () => api.get('/admin/stats').then(r => r.data);
export const getUsers = () => api.get('/admin/users').then(r => r.data);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`).then(r => r.data);
export const deleteUsers = (payload) => api.delete('/admin/users', { data: payload }).then(r => r.data);
export const getLogs = () => api.get('/admin/logs').then(r => r.data);
export const setAttendance = (id, attended) => api.put(`/admin/attendance/${id}`, { attended }).then(r => r.data);
export const checkIn = (registrationId) => api.post('/admin/check-in', { registrationId }).then(r => r.data);
