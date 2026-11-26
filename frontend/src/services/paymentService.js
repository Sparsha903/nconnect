import api from './api';

/* ── UPI flow ── */
export const initiateUpiPayment = (registrationId) =>
  api.post('/payments/upi/initiate', { registrationId }).then(r => r.data);

export const submitUpiPayment = (paymentId, transactionId, screenshotBase64) =>
  api.post('/payments/upi/submit', { paymentId, transactionId, screenshotBase64 }).then(r => r.data);

/* ── Admin actions ── */
export const approvePayment = (id, note = '') =>
  api.post(`/payments/${id}/approve`, { note }).then(r => r.data);

export const rejectPayment = (id, note = '') =>
  api.post(`/payments/${id}/reject`, { note }).then(r => r.data);

/* ── Existing ── */
export const myPayments  = () => api.get('/payments/mine').then(r => r.data);
export const allPayments = () => api.get('/payments').then(r => r.data);
