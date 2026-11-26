export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const inr = (n) => (n === 0 ? 'Free' : `₹${n}`);
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong. Please try again.';
