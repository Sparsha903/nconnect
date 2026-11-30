const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendWelcomeEmail } = require('../utils/sendEmail');
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '365d' });
const clean = (u) => { const o = u.toObject(); delete o.password; return o; };
const FIELDS = ['name', 'phone', 'userType', 'collegeName', 'course', 'department', 'currentYear', 'graduationYear',
  'companyName', 'jobRole', 'yearsOfExperience', 'emailUpdates'];
const pick = (b) => Object.fromEntries(FIELDS.filter(k => b[k] !== undefined && b[k] !== '').map(k => [k, b[k]]));
const bad = (msg, status = 400) => Object.assign(new Error(msg), { status });

exports.register = async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.name || !b.email || !b.phone || !b.password) throw bad('Name, email, contact number and password are required.');
    if (b.password !== b.confirmPassword) throw bad('Passwords do not match.');
    if (b.password.length < 6) throw bad('Password must be at least 6 characters.');
    if (await User.findOne({ email: b.email.toLowerCase() })) throw bad('An account with this email already exists. Please log in.', 409);
    const data = pick(b);
    if (data.userType === 'professional') { delete data.collegeName; delete data.course; delete data.graduationYear; }
    const user = await User.create({ ...data, email: b.email, password: b.password, role: 'user' });
    sendWelcomeEmail(user);
    res.status(201).json({ token: sign(user), user: clean(user) });
  } catch (e) { next(e); }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password, adminOnly } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password || ''))) throw bad('Incorrect email or password.', 401);
    if (adminOnly && user.role !== 'admin') throw bad('This account is not an admin.', 403);
    res.json({ token: sign(user), user: clean(user) });
  } catch (e) { next(e); }
};
exports.me = (req, res) => res.json(clean(req.user));
exports.updateMe = async (req, res, next) => {
  try { Object.assign(req.user, pick(req.body)); await req.user.save(); res.json(clean(req.user)); } catch (e) { next(e); }
};
