const AdminLog = require('../models/AdminLog');
module.exports = (req, action, targetId) => AdminLog.create({ adminId: req.user._id, action, targetId }).catch(() => {});
