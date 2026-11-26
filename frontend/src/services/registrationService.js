import api from './api';
export const createRegistration = (eventId) => api.post('/registrations', { eventId }).then(r => r.data);
export const myRegistrations = () => api.get('/registrations/mine').then(r => r.data);
export const allRegistrations = (eventId) => api.get('/registrations', { params: eventId ? { eventId } : {} }).then(r => r.data);
