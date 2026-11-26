const r = require('express').Router();
const c = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware'); const admin = require('../middleware/adminMiddleware');
r.post('/', protect, c.create); r.get('/mine', protect, c.mine); r.get('/', protect, admin, c.all);
module.exports = r;
