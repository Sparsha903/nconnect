import api from './api';
export const submitFeedback = (d) => api.post('/feedback', d).then(r => r.data);
export const myFeedback = () => api.get('/feedback/mine').then(r => r.data);
export const allFeedback = (eventId) => api.get('/feedback', { params: eventId ? { eventId } : {} }).then(r => r.data);
export const feedbackSummary = () => api.get('/feedback/summary').then(r => r.data);
