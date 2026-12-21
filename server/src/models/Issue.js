const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: { values: ['open', 'in-progress', 'resolved', 'closed'], message: 'Invalid status' },
      default: 'open',
    },
    priority: {
      type: String,
      enum: { values: ['low', 'medium', 'high', 'critical'], message: 'Invalid priority' },
      default: 'medium',
    },
    assignee: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Issue', issueSchema);
