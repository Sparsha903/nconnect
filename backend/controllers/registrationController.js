const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Payment = require('../models/Payment');
const { generateRegistrationId } = require('../utils/helpers');
const { sendPassConfirmedEmail } = require('../utils/sendEmail');
exports.create = async (req, res, next) => {
  try {
    const ev = await Event.findById(req.body.eventId);
    if (!ev || ev.status !== 'upcoming') return res.status(400).json({ message: 'This event is not open for registration.' });
    let reg = await Registration.findOne({ user: req.user._id, event: ev._id });
    if (reg && reg.status === 'confirmed') return res.status(409).json({ message: 'You are already registered for this event.', registration: reg });
    if (!reg) {
      if (ev.capacity > 0 && (await Registration.countDocuments({ event: ev._id, status: 'confirmed' })) >= ev.capacity)
        return res.status(400).json({ message: 'This event is full.' });
      reg = await Registration.create({
        user: req.user._id, event: ev._id, registrationId: generateRegistrationId(),
        status: ev.fee === 0 ? 'confirmed' : 'pending',
      });
    }
    const populated = await reg.populate('event');
    if (populated.status === 'confirmed') sendPassConfirmedEmail(req.user, populated);
    res.status(201).json(populated);
  } catch (e) { next(e); }
};
exports.mine = async (req, res, next) => {
  try {
    const [regs, payments] = await Promise.all([
      Registration.find({ user: req.user._id }).populate('event').sort({ createdAt: -1 }).lean(),
      Payment.find({ user: req.user._id }).sort({ createdAt: -1 }).lean(),
    ]);
    const txnByReg = {};
    for (const p of payments) {
      const k = String(p.registration);
      if (!txnByReg[k] && (p.transactionId || p.paymentId)) {
        txnByReg[k] = p.transactionId || p.paymentId;
      }
    }
    res.json(regs.map(r => ({ ...r, transactionId: txnByReg[String(r._id)] || '' })));
  } catch (e) { next(e); }
};
exports.all = async (req, res, next) => {
  try {
    const q = req.query.eventId ? { event: req.query.eventId } : {};
    res.json(await Registration.find(q).populate('user', 'name email phone userType collegeName course graduationYear companyName jobRole yearsOfExperience').populate('event', 'title date').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
};
