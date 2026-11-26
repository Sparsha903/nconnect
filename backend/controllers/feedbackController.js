const Feedback = require('../models/Feedback');
const Registration = require('../models/Registration');
exports.create = async (req, res, next) => {
  try {
    const { eventId, rating, experience, suggestions, comments } = req.body;
    const reg = await Registration.findOne({ user: req.user._id, event: eventId, status: 'confirmed' });
    if (!reg) return res.status(403).json({ message: 'Only registered participants can submit feedback for this event.' });
    if (await Feedback.exists({ user: req.user._id, event: eventId })) return res.status(409).json({ message: 'You have already submitted feedback for this event.' });
    const fb = await Feedback.create({ user: req.user._id, event: eventId, registration: reg._id, rating, experience, suggestions, comments });
    res.status(201).json(fb);
  } catch (e) { next(e); }
};
exports.mine = async (req, res, next) => {
  try { res.json(await Feedback.find({ user: req.user._id }).populate('event', 'title date')); } catch (e) { next(e); }
};
exports.all = async (req, res, next) => {
  try {
    const q = req.query.eventId ? { event: req.query.eventId } : {};
    res.json(await Feedback.find(q).populate('user', 'name').populate('event', 'title').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
};
exports.summary = async (req, res, next) => {
  try {
    res.json(await Feedback.aggregate([
      { $group: { _id: '$event', average: { $avg: '$rating' }, count: { $sum: 1 } } },
      { $lookup: { from: 'events', localField: '_id', foreignField: '_id', as: 'event' } },
      { $unwind: '$event' }, { $project: { title: '$event.title', average: { $round: ['$average', 2] }, count: 1 } },
    ]));
  } catch (e) { next(e); }
};
