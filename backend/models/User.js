const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, unique: true, trim: true },
  linkedinUrl: { type: String, trim: true },
  password: { type: String, minlength: 6, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  userType: { type: String, enum: ['student', 'professional'], default: 'student' },
  // Student (optional)
  collegeName: String, course: String, department: String, currentYear: String, graduationYear: Number,
  // Professional (optional)
  companyName: String, jobRole: String, yearsOfExperience: Number,
  emailUpdates: { type: Boolean, default: true },
  // Email OTP verification
  emailVerified: { type: Boolean, default: false },
  emailOtp: { type: String, select: false },
  emailOtpExpiry: { type: Date, select: false },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.password || !this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
userSchema.methods.matchPassword = function (p) { return this.password ? bcrypt.compare(p, this.password) : false; };

module.exports = mongoose.model('User', userSchema);
