const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendOtpEmail } = require('../utils/sendEmail');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '365d' });
const clean = (u) => { const o = u.toObject(); delete o.password; delete o.emailOtp; delete o.emailOtpExpiry; return o; };
const FIELDS = ['name', 'phone', 'linkedinUrl', 'userType', 'collegeName', 'course', 'department', 'currentYear', 'graduationYear',
  'companyName', 'jobRole', 'yearsOfExperience', 'emailUpdates'];
const pick = (b) => Object.fromEntries(FIELDS.filter(k => b[k] !== undefined && b[k] !== '').map(k => [k, b[k]]));
const bad = (msg, status = 400) => Object.assign(new Error(msg), { status });
const makeOtp = () => String(Math.floor(100000 + Math.random() * 900000));
const normalizePhone = (p) => String(p || '').replace(/\s+/g, '').trim();

exports.register = async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.name || !b.email || !b.phone) throw bad('Name, email and contact number are required.');
    if (!b.linkedinUrl || !String(b.linkedinUrl).trim()) throw bad('LinkedIn profile URL is required.');

    const email = b.email.toLowerCase().trim();
    const phone = normalizePhone(b.phone);

    const existing = await User.findOne({ $or: [{ email }, { phone }] });
    if (existing) {
      if (existing.role === 'admin') throw bad('This email or phone belongs to an admin account.', 409);
      return res.status(200).json({
        alreadyRegistered: true,
        token: sign(existing),
        user: clean(existing),
      });
    }

    const data = pick(b);
    if (data.userType === 'professional') { delete data.collegeName; delete data.course; delete data.graduationYear; }

    const otp = makeOtp();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      ...data,
      email,
      phone,
      role: 'user',
      emailVerified: false,
      emailOtp: otp,
      emailOtpExpiry: expiry,
    });

    sendOtpEmail(user.email, otp, user.name);
    res.status(201).json({ needsVerification: true, alreadyRegistered: false, userId: user._id, email: user.email });
  } catch (e) { next(e); }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) throw bad('User ID and OTP are required.');

    const user = await User.findById(userId).select('+emailOtp +emailOtpExpiry');
    if (!user) throw bad('User not found.', 404);
    if (!user.emailOtp || user.emailOtp !== String(otp).trim()) throw bad('Incorrect OTP. Please try again.');
    if (!user.emailOtpExpiry || user.emailOtpExpiry < new Date()) throw bad('This OTP has expired. Request a new one.');

    user.emailVerified = true;
    user.emailOtp = undefined;
    user.emailOtpExpiry = undefined;
    await user.save();

    res.json({ token: sign(user), user: clean(user) });
  } catch (e) { next(e); }
};

exports.resendOtp = async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!userId) throw bad('User ID is required.');

    const user = await User.findById(userId).select('+emailOtp +emailOtpExpiry');
    if (!user) throw bad('User not found.', 404);

    const otp = makeOtp();
    user.emailOtp = otp;
    user.emailOtpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    sendOtpEmail(user.email, otp, user.name);
    res.json({ message: 'OTP resent.' });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password, adminOnly } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password || ''))) throw bad('Incorrect email or password.', 401);
    if (adminOnly && user.role !== 'admin') throw bad('This account is not an admin.', 403);
    res.json({ token: sign(user), user: clean(user) });
  } catch (e) { next(e); }
};

exports.me = (req, res) => res.json(clean(req.user));
exports.updateMe = async (req, res, next) => {
  try { Object.assign(req.user, pick(req.body)); await req.user.save(); res.json(clean(req.user)); } catch (e) { next(e); }
};
