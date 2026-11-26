const r     = require('express').Router();
const c     = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

// User routes
r.post('/order',         protect, c.createOrder);
r.post('/verify',        protect, c.verify);
r.post('/upi/initiate',  protect, c.initiateUpi);
r.post('/upi/submit',    protect, c.submitUpi);
r.get('/mine',           protect, c.mine);

// Admin routes
r.get('/',               protect, admin, c.all);
r.post('/:id/approve',   protect, admin, c.approveUpi);
r.post('/:id/reject',    protect, admin, c.rejectUpi);

module.exports = r;
