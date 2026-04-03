const express = require('express');
const Topic = require('../models/Topic');
const router = express.Router();

// Get all topics
router.get('/', async (req, res) => {
  try {
    const { category, sort = 'newest' } = req.query;
    
    const filter = { status: 'active' };
    if (category && category !== 'all') {
      filter.category = category;
    }

    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'popular':
        sortOption = { 'statistics.engagementScore': -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const topics = await Topic.find(filter)
      .populate('createdBy', 'username firstName lastName')
      .sort(sortOption)
      .limit(20);

    res.json({ topics });
  } catch (error) {
    console.error('Get topics error:', error);
    res.status(500).json({ message: 'Failed to get topics' });
  }
});

// Get single topic
router.get('/:id', async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id)
      .populate('createdBy', 'username firstName lastName');

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    res.json({ topic });
  } catch (error) {
    console.error('Get topic error:', error);
    res.status(500).json({ message: 'Failed to get topic' });
  }
});

module.exports = router;