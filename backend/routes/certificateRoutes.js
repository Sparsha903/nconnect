const r = require('express').Router();
const c = require('../controllers/certificateController');
const { protect } = require('../middleware/authMiddleware'); const admin = require('../middleware/adminMiddleware');
r.get('/mine', protect, c.mine); r.get('/', protect, admin, c.all);
r.post('/generate/:registrationId', protect, admin, c.generate); r.get('/:id/download', protect, c.download);
module.exports = r;
