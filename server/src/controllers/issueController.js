const Issue = require('../models/Issue');
const asyncHandler = require('../middleware/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/issues?status=&priority=&q=
exports.getIssues = asyncHandler(async (req, res) => {
  const { status, priority, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };

  const issues = await Issue.find(filter).sort({ createdAt: -1 });
  res.json(issues);
});

// GET /api/issues/stats
exports.getStats = asyncHandler(async (req, res) => {
  const rows = await Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = { open: 0, 'in-progress': 0, resolved: 0, closed: 0, total: 0 };
  rows.forEach((r) => {
    stats[r._id] = r.count;
    stats.total += r.count;
  });
  res.json(stats);
});

// GET /api/issues/:id
exports.getIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ message: 'Issue not found' });
  res.json(issue);
});

// POST /api/issues
exports.createIssue = asyncHandler(async (req, res) => {
  const { title, description, status, priority, assignee } = req.body;
  const issue = await Issue.create({ title, description, status, priority, assignee });
  res.status(201).json(issue);
});

// PUT /api/issues/:id
exports.updateIssue = asyncHandler(async (req, res) => {
  const { title, description, status, priority, assignee } = req.body;
  const issue = await Issue.findByIdAndUpdate(
    req.params.id,
    { title, description, status, priority, assignee },
    { new: true, runValidators: true }
  );
  if (!issue) return res.status(404).json({ message: 'Issue not found' });
  res.json(issue);
});

// DELETE /api/issues/:id
exports.deleteIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) return res.status(404).json({ message: 'Issue not found' });
  res.json({ message: 'Issue deleted' });
});
