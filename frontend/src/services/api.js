import axios from 'axios';

const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || '/api' });
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('nc_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

const data = (p) => p.then(r => r.data);

// Auth
export const register  = (d) => data(api.post('/auth/register', d));
export const login     = (d) => data(api.post('/auth/login', d));
export const verifyOtp = (d) => data(api.post('/auth/verify-otp', d));
export const resendOtp = (d) => data(api.post('/auth/resend-otp', d));
export const getMe     = () => data(api.get('/auth/me'));
export const updateMe  = (d) => data(api.put('/auth/me', d));

// Events
export const getEvents   = (status) => data(api.get('/events', { params: status ? { status } : {} }));
export const getEvent    = (id) => data(api.get(`/events/${id}`));
export const createEvent = (d) => data(api.post('/events', d));
export const updateEvent = (id, d) => data(api.put(`/events/${id}`, d));
export const deleteEvent = (id) => data(api.delete(`/events/${id}`));

// Registrations
export const createRegistration = (eventId) => data(api.post('/registrations', { eventId }));
export const myRegistrations    = () => data(api.get('/registrations/mine'));
export const allRegistrations   = (eventId) => data(api.get('/registrations', { params: eventId ? { eventId } : {} }));

// Payments
export const initiateUpiPayment = (registrationId) => data(api.post('/payments/upi/initiate', { registrationId }));
export const submitUpiPayment   = (paymentId, transactionId, screenshotBase64) =>
  data(api.post('/payments/upi/submit', { paymentId, transactionId, screenshotBase64 }));
export const approvePayment = (id, note = '') => data(api.post(`/payments/${id}/approve`, { note }));
export const rejectPayment  = (id, note = '') => data(api.post(`/payments/${id}/reject`, { note }));
export const myPayments     = () => data(api.get('/payments/mine'));
export const allPayments    = () => data(api.get('/payments'));

// Certificates
export const myCertificates      = () => data(api.get('/certificates/mine'));
export const allCertificates     = () => data(api.get('/certificates'));
export const generateCertificate = (registrationId) => data(api.post(`/certificates/generate/${registrationId}`));
export const publishCertificates = (eventId) => data(api.post(`/certificates/publish/${eventId}`));
export async function downloadCertificate(cert) {
  const r = await api.get(`/certificates/${cert._id}/download`, { responseType: 'blob' });
  const url = URL.createObjectURL(r.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cert.certificateId}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

// Feedback
export const submitFeedback  = (d) => data(api.post('/feedback', d));
export const myFeedback      = () => data(api.get('/feedback/mine'));
export const allFeedback     = (eventId) => data(api.get('/feedback', { params: eventId ? { eventId } : {} }));
export const feedbackSummary = () => data(api.get('/feedback/summary'));

// Admin
export const getStats      = () => data(api.get('/admin/stats'));
export const getUsers      = () => data(api.get('/admin/users'));
export const deleteUser    = (id) => data(api.delete(`/admin/users/${id}`));
export const deleteUsers   = (payload) => data(api.delete('/admin/users', { data: payload }));
export const getLogs       = () => data(api.get('/admin/logs'));
export const setAttendance = (id, attended) => data(api.put(`/admin/attendance/${id}`, { attended }));
export const checkIn       = (registrationId) => data(api.post('/admin/check-in', { registrationId }));

export default api;
