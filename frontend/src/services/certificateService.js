import api from './api';
export const myCertificates = () => api.get('/certificates/mine').then(r => r.data);
export const allCertificates = () => api.get('/certificates').then(r => r.data);
export const generateCertificate = (registrationId) => api.post(`/certificates/generate/${registrationId}`).then(r => r.data);
export async function downloadCertificate(cert) {
  const r = await api.get(`/certificates/${cert._id}/download`, { responseType: 'blob' });
  const url = URL.createObjectURL(r.data);
  const a = document.createElement('a'); a.href = url; a.download = `${cert.certificateId}.pdf`; a.click();
  URL.revokeObjectURL(url);
}
