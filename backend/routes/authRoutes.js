const r = require('express').Router();
const c = require('../controllers/authController');
const { protect } = require('../middleware');

r.post('/register', c.register);
r.post('/login', c.login);
r.post('/verify-otp', c.verifyOtp);
r.post('/resend-otp', c.resendOtp);
r.get('/me', protect, c.me);
r.put('/me', protect, c.updateMe);

module.exports = r;
