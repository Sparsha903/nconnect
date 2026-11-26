const mongoose = require('mongoose');
module.exports = mongoose.model('AdminLog', new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  targetId: mongoose.Schema.Types.ObjectId,
  timestamp: { type: Date, default: Date.now },
}));
