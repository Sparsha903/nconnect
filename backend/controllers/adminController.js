const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Payment = require('../models/Payment');
const Feedback = require('../models/Feedback');
const Certificate = require('../models/Certificate');
const AdminLog = require('../models/AdminLog');
const { logAction } = require('../utils/helpers');
exports.stats = async (req, res, next) => {
  try {
    const [users, events, registrations, attended, feedback, revenue] = await Promise.all([
      User.countDocuments({ role: 'user' }), Event.countDocuments(), Registration.countDocuments({ status: 'confirmed' }),
      Registration.countDocuments({ attended: true }), Feedback.countDocuments(),
      Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    res.json({ users, events, registrations, attended, feedback, revenue: revenue[0]?.total || 0 });
  } catch (e) { next(e); }
};
exports.users = async (req, res, next) => { try { res.json(await User.find({ role: 'user' }).sort({ createdAt: -1 })); } catch (e) { next(e); } };
async function purgeUsers(ids) {
  await Promise.all([
    Registration.deleteMany({ user: { $in: ids } }),
    Payment.deleteMany({ user: { $in: ids } }),
    Certificate.deleteMany({ user: { $in: ids } }),
    Feedback.deleteMany({ user: { $in: ids } }),
  ]);
  return User.deleteMany({ _id: { $in: ids }, role: 'user' });
}
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'user' });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    await purgeUsers([user._id]);
    logAction(req, `Deleted user ${user.email}`, user._id);
    res.json({ deletedCount: 1 });
  } catch (e) { next(e); }
};
exports.deleteUsers = async (req, res, next) => {
  try {
    const { ids, all } = req.body || {};
    let targetIds = [];
    if (all === true) {
      const users = await User.find({ role: 'user' }).select('_id');
      targetIds = users.map(u => u._id);
    } else if (Array.isArray(ids) && ids.length) {
      const users = await User.find({ _id: { $in: ids }, role: 'user' }).select('_id');
      targetIds = users.map(u => u._id);
    } else {
      return res.status(400).json({ message: 'Provide user ids or set all: true.' });
    }
    if (!targetIds.length) return res.json({ deletedCount: 0 });
    const result = await purgeUsers(targetIds);
    logAction(req, `Deleted ${result.deletedCount} user(s)`);
    res.json({ deletedCount: result.deletedCount });
  } catch (e) { next(e); }
};
exports.setAttendance = async (req, res, next) => {
  try {
    const attended = !!req.body.attended;
    const reg = await Registration.findById(req.params.registrationId);
    if (!reg) return res.status(404).json({ message: 'Registration not found.' });
    if (reg.status !== 'confirmed') return res.status(400).json({ message: 'Only paid registrations can be checked in.' });
    reg.attended = attended; reg.attendedAt = attended ? new Date() : undefined; await reg.save();
    logAction(req, `${attended ? 'Checked in' : 'Unchecked'} ${reg.registrationId}`, reg._id);
    res.json(reg);
  } catch (e) { next(e); }
};
// Check-in by scanning the pass QR (value = registrationId|eventId)
exports.checkInByCode = async (req, res, next) => {
  try {
    const reg = await Registration.findOne({ registrationId: String(req.body.registrationId || '').trim().toUpperCase() }).populate('user', 'name').populate('event', 'title');
    if (!reg) return res.status(404).json({ message: 'No registration found for that ID.' });
    if (reg.status !== 'confirmed') return res.status(400).json({ message: 'Payment not completed for this registration.' });
    reg.attended = true; reg.attendedAt = new Date(); await reg.save();
    logAction(req, `Checked in ${reg.registrationId}`, reg._id);
    res.json(reg);
  } catch (e) { next(e); }
};
exports.logs = async (req, res, next) => { try { res.json(await AdminLog.find().populate('adminId', 'name').sort({ timestamp: -1 }).limit(200)); } catch (e) { next(e); } };
