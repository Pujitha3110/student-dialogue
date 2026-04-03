const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Debate = require('../models/Debate');
const Topic = require('../models/Topic');
const router = express.Router();

// Auth + role middleware
const requireRole = (roles) => async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -refreshTokens');
    if (!user || user.status !== 'active') return res.status(401).json({ message: 'Unauthorized' });
    if (!roles.includes(user.role)) return res.status(403).json({ message: 'Insufficient permissions' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const requireMod = requireRole(['moderator', 'admin']);
const requireAdmin = requireRole(['admin']);

// GET dashboard stats
router.get('/dashboard', requireMod, async (req, res) => {
  try {
    const [totalUsers, activeUsers, totalDebates, activeDebates, totalTopics] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'active', lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
      Debate.countDocuments(),
      Debate.countDocuments({ status: 'active' }),
      Topic.countDocuments({ status: 'active' })
    ]);

    // Count reported arguments
    const reportedDebates = await Debate.aggregate([
      { $unwind: '$arguments' },
      { $match: { 'arguments.reports': { $exists: true, $not: { $size: 0 } } } },
      { $count: 'total' }
    ]);

    const pendingReports = reportedDebates[0]?.total || 0;

    // Category distribution
    const categoryStats = await Topic.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      stats: {
        users: { total: totalUsers, active: activeUsers },
        debates: { total: totalDebates, active: activeDebates },
        topics: { total: totalTopics },
        reports: { pending: pendingReports }
      },
      categories: categoryStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get dashboard stats' });
  }
});

// GET all users (admin only)
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const { status, role, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (role && role !== 'all') filter.role = role;
    if (search) {
      filter.$or = [
        { username: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { firstName: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const users = await User.find(filter)
      .select('-password -refreshTokens')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get users' });
  }
});

// PUT update user role (admin only)
router.put('/users/:id/role', requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password -refreshTokens');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Role updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update role' });
  }
});

// PUT update user status - warn/suspend/ban (moderator+)
router.put('/users/:id/status', requireMod, async (req, res) => {
  try {
    const { status, reason } = req.body;
    if (!['active', 'suspended', 'banned'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot change your own status' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    // Moderators can't ban admins
    if (targetUser.role === 'admin' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Cannot moderate an admin account' });
    }

    targetUser.status = status;
    // Clear tokens if suspending/banning
    if (status !== 'active') targetUser.refreshTokens = [];
    await targetUser.save();

    res.json({
      message: `User ${status} successfully`,
      user: { id: targetUser._id, username: targetUser.username, status: targetUser.status }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status' });
  }
});

// GET reported content (moderator+)
router.get('/reports', requireMod, async (req, res) => {
  try {
    const debates = await Debate.find({
      'arguments.reports.0': { $exists: true }
    })
      .populate('creator', 'username')
      .populate('topic', 'title')
      .populate('arguments.author', 'username')
      .populate('arguments.reports.reportedBy', 'username')
      .sort({ updatedAt: -1 });

    // Extract reported arguments
    const reports = [];
    debates.forEach(debate => {
      debate.arguments.forEach(arg => {
        if (arg.reports && arg.reports.length > 0) {
          reports.push({
            debateId: debate._id,
            debateTitle: debate.title,
            argument: {
              id: arg._id,
              content: arg.content,
              author: arg.author,
              side: arg.side,
              reports: arg.reports,
              isHidden: arg.isHidden || false
            }
          });
        }
      });
    });

    res.json({ reports, total: reports.length });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get reports' });
  }
});

// PUT hide/remove reported argument (moderator+)
router.put('/debates/:debateId/arguments/:argumentId/moderate', requireMod, async (req, res) => {
  try {
    const { action, reason } = req.body; // action: 'hide' or 'restore'

    const debate = await Debate.findById(req.params.debateId);
    if (!debate) return res.status(404).json({ message: 'Debate not found' });

    const argument = debate.arguments.id(req.params.argumentId);
    if (!argument) return res.status(404).json({ message: 'Argument not found' });

    if (action === 'hide') {
      argument.isHidden = true;
      argument.moderatedBy = req.user._id;
      argument.moderationReason = reason || 'Violated community guidelines';
    } else if (action === 'restore') {
      argument.isHidden = false;
      argument.moderatedBy = null;
      argument.moderationReason = null;
    } else if (action === 'delete') {
      argument.deleteOne();
    }

    await debate.save();
    res.json({ message: `Argument ${action}d successfully` });
  } catch (error) {
    res.status(500).json({ message: 'Failed to moderate argument' });
  }
});

// GET analytics (admin only)
router.get('/analytics', requireAdmin, async (req, res) => {
  try {
    const now = new Date();
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      days.push(date.toISOString().split('T')[0]);
    }

    // Users registered per day (last 7 days)
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Debates created per day (last 7 days)
    const debateActivity = await Debate.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Top users by reputation
    const topUsers = await User.find({ status: 'active' })
      .select('username firstName lastName reputation statistics')
      .sort({ 'reputation.points': -1 })
      .limit(5);

    // Debate type distribution
    const debateTypes = await Debate.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // Debate status distribution
    const debateStatuses = await Debate.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      analytics: {
        userGrowth,
        debateActivity,
        topUsers,
        distributions: { debateTypes, debateStatuses }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get analytics' });
  }
});

module.exports = router;