const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  registration: { type: mongoose.Schema.Types.ObjectId, ref: 'Registration', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  experience: { type: String, required: true },
  suggestions: String,
  comments: String,
}, { timestamps: true });
s.index({ user: 1, event: 1 }, { unique: true }); // prevents duplicate submissions
module.exports = mongoose.model('Feedback', s);
