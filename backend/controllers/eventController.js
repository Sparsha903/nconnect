const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { logAction } = require('../utils/helpers');
exports.list = async (req, res, next) => {
  try {
    const q = req.query.status ? { status: req.query.status } : {};
    res.json(await Event.find(q).sort({ date: 1 }));
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: 'Event not found.' });
    res.json(ev);
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try { const ev = await Event.create(req.body); logAction(req, `Created event: ${ev.title}`, ev._id); res.status(201).json(ev); } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const ev = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!ev) return res.status(404).json({ message: 'Event not found.' });
    logAction(req, `Updated event: ${ev.title}`, ev._id); res.json(ev);
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try {
    if (await Registration.exists({ event: req.params.id })) return res.status(400).json({ message: 'This event has registrations. Mark it as cancelled instead of deleting.' });
    const ev = await Event.findByIdAndDelete(req.params.id);
    if (ev) logAction(req, `Deleted event: ${ev.title}`, ev._id);
    res.json({ message: 'Event deleted.' });
  } catch (e) { next(e); }
};
