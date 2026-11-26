const crypto = require('crypto');
module.exports = () => `NC-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
