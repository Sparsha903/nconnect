const mongoose = require('mongoose');
// A registration can have multiple payment attempts.
module.exports = mongoose.model('Payment', new mongoose.Schema({
  registration: { type: mongoose.Schema.Types.ObjectId, ref: 'Registration', required: true },
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User',         required: true },
  event:        { type: mongoose.Schema.Types.ObjectId, ref: 'Event',        required: true },
  amount:       { type: Number, required: true },
  currency:     { type: String, default: 'INR' },
  orderId:      { type: String, required: true, index: true },
  paymentId:    String,
  signature:    String,
  mock:         { type: Boolean, default: false },
  // UPI manual-verification fields
  transactionId:   { type: String, default: '' },
  screenshotUrl:   { type: String, default: '' },   // base64 data-URL stored for simplicity
  adminNote:       { type: String, default: '' },
  status: {
    type: String,
    enum: ['created', 'pending_verification', 'paid', 'failed', 'rejected'],
    default: 'created',
  },
}, { timestamps: true }));
