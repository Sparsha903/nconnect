const fs = require('fs');
const Certificate = require('../models/Certificate');
const Registration = require('../models/Registration');
const generateCertificateId = require('../utils/generateCertificateId');
const { generate } = require('../services/certificateService');
const logAction = require('../utils/logAction');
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
    }
    res.status(201).json(cert);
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
