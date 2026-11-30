const Payment      = require('../models/Payment');
const Registration = require('../models/Registration');
const svc          = require('../services/paymentService');
const User         = require('../models/User');
const { sendPaymentSubmittedEmail, sendPaymentApprovedEmail, sendPaymentRejectedEmail } = require('../utils/sendEmail');

/* ── Create order (unchanged – used by old Razorpay path, kept for compat) ── */
exports.createOrder = async (req, res, next) => {
  try {
    const reg = await Registration.findOne({ _id: req.body.registrationId, user: req.user._id }).populate('event');
    if (!reg) return res.status(404).json({ message: 'Registration not found.' });
    if (reg.status === 'confirmed') return res.status(400).json({ message: 'This registration is already paid.' });
    const amount = reg.event.fee;
    const order  = await svc.createOrder(amount, reg.registrationId);
    const payment = await Payment.create({
      registration: reg._id, user: req.user._id, event: reg.event._id,
      amount, orderId: order.id, mock: !!order.mock,
    });
    res.json({ order, key: svc.keyId(), mock: !!order.mock, paymentRecordId: payment._id, registration: reg });
  } catch (e) { next(e); }
};

/* ── UPI: initiate (create a pending_verification record + return QR data) ── */
exports.initiateUpi = async (req, res, next) => {
  try {
    const reg = await Registration.findOne({ _id: req.body.registrationId, user: req.user._id }).populate('event');
    if (!reg) return res.status(404).json({ message: 'Registration not found.' });
    if (reg.status === 'confirmed') return res.status(400).json({ message: 'Already paid.' });

    // Reuse an existing pending record if the user clicks back and retries
    let payment = await Payment.findOne({ registration: reg._id, user: req.user._id, status: { $in: ['created', 'pending_verification'] } });
    if (!payment) {
      const fakeOrderId = `upi_${require('crypto').randomBytes(8).toString('hex')}`;
      payment = await Payment.create({
        registration: reg._id, user: req.user._id, event: reg.event._id,
        amount: reg.event.fee, orderId: fakeOrderId, mock: false,
      });
    }

    res.json({
      paymentId: payment._id,
      amount:    payment.amount,
      upiId:     process.env.UPI_ID     || 'your-upi@bank',
      upiName:   process.env.UPI_NAME   || 'nConnect',
      registration: reg,
    });
  } catch (e) { next(e); }
};

/* ── UPI: submit transaction proof ── */
exports.submitUpi = async (req, res, next) => {
  try {
    const { paymentId, transactionId, screenshotBase64 } = req.body;
    if (!transactionId || !transactionId.trim())
      return res.status(400).json({ message: 'Transaction ID is required.' });

    const payment = await Payment.findOne({ _id: paymentId, user: req.user._id });
    if (!payment) return res.status(404).json({ message: 'Payment record not found.' });
    if (payment.status === 'paid') return res.status(400).json({ message: 'Already verified.' });

    payment.transactionId  = transactionId.trim();
    payment.screenshotUrl  = screenshotBase64 || '';
    payment.status         = 'pending_verification';
    await payment.save();

    const reg = await Registration.findById(payment.registration).populate('event');
    sendPaymentSubmittedEmail(req.user, reg, payment);

    res.json({ message: 'Submitted for admin verification. You will be notified once approved.', payment });
  } catch (e) { next(e); }
};

/* ── Admin: approve UPI payment ── */
exports.approveUpi = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found.' });
    if (payment.status === 'paid') return res.json({ message: 'Already paid.', payment });

    payment.status    = 'paid';
    payment.adminNote = req.body.note || '';
    await payment.save();

    const reg = await Registration.findByIdAndUpdate(payment.registration, { status: 'confirmed' }, { new: true }).populate('event');
    const user = await User.findById(payment.user);
    if (user) sendPaymentApprovedEmail(user, reg, payment);
    res.json({ payment, registration: reg });
  } catch (e) { next(e); }
};

/* ── Admin: reject UPI payment ── */
exports.rejectUpi = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found.' });
    payment.status    = 'rejected';
    payment.adminNote = req.body.note || '';
    await payment.save();
    const [user, reg] = await Promise.all([
      User.findById(payment.user),
      Registration.findById(payment.registration).populate('event'),
    ]);
    if (user) sendPaymentRejectedEmail(user, reg, payment);
    res.json({ payment });
  } catch (e) { next(e); }
};

/* ── Razorpay verify (kept for compat) ── */
exports.verify = async (req, res, next) => {
  try {
    const { orderId, paymentId, signature } = req.body;
    const payment = await Payment.findOne({ orderId, user: req.user._id });
    if (!payment) return res.status(404).json({ message: 'Payment not found.' });
    if (payment.status === 'paid')
      return res.json({ payment, registration: await Registration.findById(payment.registration).populate('event') });
    if (!svc.verify(orderId, paymentId, signature, payment.mock)) {
      payment.status = 'failed'; await payment.save();
      return res.status(400).json({ message: 'Payment could not be verified.' });
    }
    payment.status = 'paid'; payment.paymentId = paymentId; payment.signature = signature; await payment.save();
    const reg = await Registration.findByIdAndUpdate(payment.registration, { status: 'confirmed' }, { new: true }).populate('event');
    const user = await User.findById(payment.user);
    if (user) sendPaymentApprovedEmail(user, reg, payment);
    res.json({ payment, registration: reg });
  } catch (e) { next(e); }
};

exports.mine = async (req, res, next) => {
  try { res.json(await Payment.find({ user: req.user._id }).populate('event', 'title date').sort({ createdAt: -1 })); } catch (e) { next(e); }
};

exports.all = async (req, res, next) => {
  try { res.json(await Payment.find().populate('user', 'name email').populate('event', 'title').sort({ createdAt: -1 })); } catch (e) { next(e); }
};
