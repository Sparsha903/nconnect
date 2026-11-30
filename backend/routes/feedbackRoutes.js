const r = require('express').Router();
const c = require('../controllers/feedbackController');
const { protect, admin } = require('../middleware');
r.post('/', protect, c.create); r.get('/mine', protect, c.mine);
r.get('/summary', protect, admin, c.summary); r.get('/', protect, admin, c.all);
module.exports = r;
