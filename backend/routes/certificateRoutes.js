const r = require('express').Router();
const c = require('../controllers/certificateController');
const { protect, admin } = require('../middleware');
r.get('/mine', protect, c.mine); r.get('/', protect, admin, c.all);
r.post('/generate/:registrationId', protect, admin, c.generate);
r.post('/publish/:eventId', protect, admin, c.publishEvent);
r.get('/:id/download', protect, c.download);
module.exports = r;
