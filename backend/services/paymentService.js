const crypto = require('crypto');
const Razorpay = require('razorpay');
const live = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
exports.isLive = live;
exports.keyId = () => process.env.RAZORPAY_KEY_ID || '';
exports.createOrder = async (amountInr, receipt) => {
  if (!live()) return { id: `mock_order_${crypto.randomBytes(6).toString('hex')}`, amount: amountInr * 100, currency: 'INR', mock: true };
  const rp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  const o = await rp.orders.create({ amount: Math.round(amountInr * 100), currency: 'INR', receipt });
  return { ...o, mock: false };
};
// The backend, never the browser, decides whether a payment is valid.
exports.verify = (orderId, paymentId, signature, mock) => {
  if (mock) return !live() && signature === 'mock_signature';
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
