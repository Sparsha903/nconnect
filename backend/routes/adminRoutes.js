const r = require('express').Router();
const c = require('../controllers/adminController');
const { protect, admin } = require('../middleware');
r.use(protect, admin);
r.get('/stats', c.stats); r.get('/users', c.users); r.delete('/users', c.deleteUsers); r.delete('/users/:id', c.deleteUser); r.get('/logs', c.logs);
r.put('/attendance/:registrationId', c.setAttendance); r.post('/check-in', c.checkInByCode);
module.exports = r;
