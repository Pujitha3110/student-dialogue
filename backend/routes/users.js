const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { timeframe = 'all', page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let dateFilter = {};
    if (timeframe === 'weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFilter = { lastActive: { $gte: weekAgo } };
    } else if (timeframe === 'monthly') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      dateFilter = { lastActive: { $gte: monthAgo } };
    }

    const users = await User.find({ status: 'active', ...dateFilter })
      .select('username firstName lastName reputation statistics badges createdAt')
      .sort({ 'reputation.points': -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments({ status: 'active', ...dateFilter });

    const leaderboard = users.map((user, index) => ({
      ...user.toJSON(),
      rank: skip + index + 1
    }));

    res.json({
      leaderboard,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      timeframe
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ message: 'Failed to get leaderboard' });
  }
});

// Get user profile
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -refreshTokens');

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to get profile' });
  }
});

module.exports = router;