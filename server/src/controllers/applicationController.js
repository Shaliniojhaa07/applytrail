const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const { STATUSES } = Application;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Only these fields can be written by clients (prevents mass assignment).
const pick = (body) => {
  const allowed = ['company', 'role', 'status', 'location', 'jobUrl', 'appliedDate', 'followUpDate', 'notes', 'priority'];
  return allowed.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key] === '' && key.endsWith('Date') ? null : body[key];
    return acc;
  }, {});
};

exports.list = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ company: rx }, { role: rx }];
  }
  const items = await Application.find(filter).sort({ updatedAt: -1 });
  res.json(items);
});

exports.stats = asyncHandler(async (req, res) => {
  const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => { byStatus[r._id] = r.count; });
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  res.json({ total, byStatus });
});

exports.getOne = asyncHandler(async (req, res) => {
  const item = await Application.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Application not found' });
  res.json(item);
});

exports.create = asyncHandler(async (req, res) => {
  const item = await Application.create(pick(req.body));
  res.status(201).json(item);
});

exports.update = asyncHandler(async (req, res) => {
  const item = await Application.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!item) return res.status(404).json({ message: 'Application not found' });
  res.json(item);
});

exports.remove = asyncHandler(async (req, res) => {
  const item = await Application.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Application not found' });
  res.status(204).send();
});
