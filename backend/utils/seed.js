require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.findOne({ email: process.env.ADMIN_EMAIL }))) {
    await User.create({ name: 'nConnect Admin', email: process.env.ADMIN_EMAIL, phone: '0000000000', password: process.env.ADMIN_PASSWORD, role: 'admin', emailVerified: true });
    console.log('Admin created:', process.env.ADMIN_EMAIL);
  }
  // Always replace events with the real upcoming event
  await Event.deleteMany({});
  await Event.create({
    title: 'nConnect by NammaQA – Connect with Industry. Discover Opportunities. Build Your Future.',
    description: 'nConnect is back! Join ~500 students, working professionals and industry experts for a day of mentorship, knowledge sharing, networking and career opportunities. Connect · Learn · Grow.',
    date: new Date('2026-12-12T10:00:00+05:30'),
    venue: 'NammaQA, Bengaluru',
    fee: 199,
    capacity: 500,
    status: 'upcoming',
  });
  console.log('Event seeded: nConnect Dec 12 2026');
  process.exit(0);
})();
