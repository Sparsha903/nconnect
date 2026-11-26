import api from './api';
export const getEvents = (status) => api.get('/events', { params: status ? { status } : {} }).then(r => r.data);
export const getEvent = (id) => api.get(`/events/${id}`).then(r => r.data);
export const createEvent = (d) => api.post('/events', d).then(r => r.data);
export const updateEvent = (id, d) => api.put(`/events/${id}`, d).then(r => r.data);
export const deleteEvent = (id) => api.delete(`/events/${id}`).then(r => r.data);
