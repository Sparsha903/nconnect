const fs = require('fs');
const Certificate = require('../models/Certificate');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { generateCertificateId, logAction } = require('../utils/helpers');
const { generate } = require('../services/certificateService');
const { sendCertificatePublishedEmail } = require('../utils/sendEmail');

exports.generate = async (req, res, next) => {
  try {
    const reg = await Registration.findById(req.params.registrationId).populate('user event');
    if (!reg) return res.status(404).json({ message: 'Registration not found.' });
    if (reg.status !== 'confirmed' || !reg.attended) return res.status(400).json({ message: 'Certificates are only issued to paid, checked-in participants.' });
    let cert = await Certificate.findOne({ registration: reg._id });
    if (!cert) {
      const certificateId = generateCertificateId();
      const filePath = await generate({ certificateId, name: reg.user.name, eventTitle: reg.event.title, eventDate: reg.event.date });
      cert = await Certificate.create({ registration: reg._id, user: reg.user._id, event: reg.event._id, certificateId, filePath });
      logAction(req, `Issued certificate ${certificateId}`, cert._id);
      sendCertificatePublishedEmail(reg.user, reg.event, cert);
    }
    res.status(201).json(cert);
  } catch (e) { next(e); }
};

exports.publishEvent = async (req, res, next) => {
  try {
    const ev = await Event.findById(req.params.eventId);
    if (!ev) return res.status(404).json({ message: 'Event not found.' });
    const isOver = ev.status === 'completed' || (ev.date && new Date(ev.date) < new Date());
    if (!isOver) return res.status(400).json({ message: 'Certificates can only be published once the event is over.' });

    const regs = await Registration.find({ event: ev._id, status: 'confirmed', attended: true }).populate('user event');
    let published = 0;
    for (const reg of regs) {
      if (!reg.user || !reg.event) continue;
      const exists = await Certificate.findOne({ registration: reg._id });
      if (!exists) {
        const certificateId = generateCertificateId();
        const filePath = await generate({ certificateId, name: reg.user.name, eventTitle: reg.event.title, eventDate: reg.event.date });
        const cert = await Certificate.create({ registration: reg._id, user: reg.user._id, event: reg.event._id, certificateId, filePath });
        sendCertificatePublishedEmail(reg.user, reg.event, cert);
        published++;
      }
    }
    if (ev.status !== 'completed') {
      ev.status = 'completed';
      await ev.save();
    }
    logAction(req, `Published ${published} certificate(s) for ${ev.title}`, ev._id);
    res.json({ published, total: regs.length, message: `Published ${published} new certificate(s) (${regs.length} total attendees).` });
  } catch (e) { next(e); }
};

exports.mine = async (req, res, next) => {
  try { res.json(await Certificate.find({ user: req.user._id }).populate('event', 'title date').sort({ issuedAt: -1 })); } catch (e) { next(e); }
};

exports.all = async (req, res, next) => {
  try { res.json(await Certificate.find().populate('user', 'name email').populate('event', 'title').sort({ issuedAt: -1 })); } catch (e) { next(e); }
};

exports.download = async (req, res, next) => {
  try {
    const cert = await Certificate.findById(req.params.id);
    if (!cert || (req.user.role !== 'admin' && String(cert.user) !== String(req.user._id))) return res.status(404).json({ message: 'Certificate not found.' });
    if (!cert.filePath || !fs.existsSync(cert.filePath)) return res.status(404).json({ message: 'Certificate file is missing.' });
    res.download(cert.filePath, `${cert.certificateId}.pdf`);
  } catch (e) { next(e); }
};
