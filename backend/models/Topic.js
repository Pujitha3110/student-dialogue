const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  category: {
    type: String,
    required: true,
    enum: ['Technology', 'Science', 'Politics', 'Ethics', 'Education', 'Open Forum']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'archived'],
    default: 'active'
  },
  statistics: {
    totalDebates: { type: Number, default: 0 },
    totalParticipants: { type: Number, default: 0 },
    engagementScore: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Topic', topicSchema);