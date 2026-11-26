exports.notFound = (req, res) => res.status(404).json({ message: 'Route not found.' });
exports.errorHandler = (err, req, res, next) => { // eslint-disable-line
  let status = err.status || 500, message = err.message || 'Something went wrong.';
  if (err.code === 11000) { status = 409; message = 'That record already exists.'; }
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map(e => e.message).join(' '); }
  if (err.name === 'CastError') { status = 400; message = 'Invalid ID.'; }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
};
