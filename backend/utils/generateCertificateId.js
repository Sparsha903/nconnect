const crypto = require('crypto');
module.exports = () => `NCERT-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
