const mongoose = require('mongoose');
module.exports = mongoose.model('Event', new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: { type: Date, required: true },
  venue: String,
  fee: { type: Number, default: 0 },
  capacity: { type: Number, default: 0 }, // 0 = unlimited
  status: { type: String, enum: ['upcoming', 'completed', 'cancelled'], default: 'upcoming' },
}, { timestamps: true }));
