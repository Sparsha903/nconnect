const crypto = require('crypto');
const AdminLog = require('../models/AdminLog');

exports.generateCertificateId = () =>
  `NCERT-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

exports.generateRegistrationId = () =>
  `NC-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

exports.logAction = (req, action, targetId) =>
  AdminLog.create({ adminId: req.user._id, action, targetId }).catch(() => {});
