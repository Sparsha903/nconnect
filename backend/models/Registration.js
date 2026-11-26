const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  registrationId: { type: String, unique: true, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  attended: { type: Boolean, default: false },
  attendedAt: Date,
}, { timestamps: true });
s.index({ user: 1, event: 1 }, { unique: true });
module.exports = mongoose.model('Registration', s);
