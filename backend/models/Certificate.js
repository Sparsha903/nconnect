const mongoose = require('mongoose');
module.exports = mongoose.model('Certificate', new mongoose.Schema({
  registration: { type: mongoose.Schema.Types.ObjectId, ref: 'Registration', required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  certificateId: { type: String, unique: true, required: true },
  filePath: String,
  issuedAt: { type: Date, default: Date.now },
}, { timestamps: true }));
