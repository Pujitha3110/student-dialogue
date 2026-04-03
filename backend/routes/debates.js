const express = require('express');
const jwt = require('jsonwebtoken');
const Debate = require('../models/Debate');
const User = require('../models/User');
const router = express.Router();

// Auth middleware
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -refreshTokens');
    if (!user || user.status !== 'active') return res.status(401).json({ message: 'Unauthorized' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Optional auth
const optAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.userId).select('-password -refreshTokens');
    }
  } catch {}
  next();
};

// GET all debates
router.get('/', optAuth, async (req, res) => {
  try {
    const { status, type, sort = 'newest' } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (type && type !== 'all') filter.type = type;

    const sortOption = sort === 'popular'
      ? { 'statistics.totalViews': -1 }
      : { createdAt: -1 };

    const debates = await Debate.find(filter)
      .populate('creator', 'username firstName lastName')
      .populate('topic', 'title category')
      .populate('participants.for.user', 'username')
      .populate('participants.against.user', 'username')
      .sort(sortOption)
      .limit(20);

    res.json({ debates });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get debates' });
  }
});

// GET single debate
router.get('/:id', optAuth, async (req, res) => {
  try {
    const debate = await Debate.findById(req.params.id)
      .populate('creator', 'username firstName lastName')
      .populate('topic', 'title category description')
      .populate('participants.for.user', 'username firstName lastName')
      .populate('participants.against.user', 'username firstName lastName')
      .populate('arguments.author', 'username firstName lastName');

    if (!debate) return res.status(404).json({ message: 'Debate not found' });

    // Increment view count
    debate.statistics.totalViews += 1;
    await debate.save();

    res.json({ debate });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get debate' });
  }
});

// POST create debate
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, topic, type, settings } = req.body;
    if (!title || !description || !topic || !type) {
      return res.status(400).json({ message: 'Title, description, topic and type are required' });
    }

    const debate = new Debate({
      title,
      description,
      topic,
      type,
      creator: req.user._id,
      status: 'waiting',
      settings: settings || {}
    });

    await debate.save();
    await debate.populate([
      { path: 'creator', select: 'username firstName lastName' },
      { path: 'topic', select: 'title category' }
    ]);

    res.status(201).json({ message: 'Debate created successfully', debate });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create debate', error: error.message });
  }
});

// POST join debate
router.post('/:id/join', auth, async (req, res) => {
  try {
    const { side } = req.body;
    if (!['for', 'against'].includes(side)) {
      return res.status(400).json({ message: 'Side must be for or against' });
    }

    const debate = await Debate.findById(req.params.id);
    if (!debate) return res.status(404).json({ message: 'Debate not found' });
    if (debate.status === 'completed') {
      return res.status(400).json({ message: 'Debate is already completed' });
    }

    // Remove from any existing side
    debate.participants.for = debate.participants.for.filter(
      p => !p.user.equals(req.user._id)
    );
    debate.participants.against = debate.participants.against.filter(
      p => !p.user.equals(req.user._id)
    );

    // Add to chosen side
    debate.participants[side].push({ user: req.user._id });

    // Auto-activate if both sides have participants
    if (debate.participants.for.length > 0 && debate.participants.against.length > 0) {
      debate.status = 'active';
    }

    await debate.save();
    await debate.populate([
      { path: 'participants.for.user', select: 'username firstName lastName' },
      { path: 'participants.against.user', select: 'username firstName lastName' }
    ]);

    res.json({ message: `Joined debate on the ${side} side`, debate });
  } catch (error) {
    res.status(500).json({ message: 'Failed to join debate' });
  }
});

// POST add argument
router.post('/:id/arguments', auth, async (req, res) => {
  try {
    const { content, side } = req.body;
    if (!content || !side) {
      return res.status(400).json({ message: 'Content and side are required' });
    }
    if (!['for', 'against'].includes(side)) {
      return res.status(400).json({ message: 'Side must be for or against' });
    }
    if (content.trim().length < 10) {
      return res.status(400).json({ message: 'Argument must be at least 10 characters' });
    }

    const debate = await Debate.findById(req.params.id);
    if (!debate) return res.status(404).json({ message: 'Debate not found' });
    if (debate.status !== 'active') {
      return res.status(400).json({ message: 'Debate is not active. Join the debate first.' });
    }

    // Check user is on the correct side
    const isOnSide = debate.participants[side].some(p => p.user.equals(req.user._id));
    if (!isOnSide) {
      return res.status(403).json({ message: `You must join the "${side}" side before posting arguments` });
    }

    const argument = {
      author: req.user._id,
      content: content.trim(),
      side,
      votes: { upvotes: [], downvotes: [] },
      score: 0
    };

    debate.arguments.push(argument);
    await debate.save();
    await debate.populate('arguments.author', 'username firstName lastName');

    const newArg = debate.arguments[debate.arguments.length - 1];

    // Update user reputation
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'reputation.points': 5 }
    });

    res.status(201).json({ message: 'Argument posted successfully', argument: newArg });
  } catch (error) {
    res.status(500).json({ message: 'Failed to post argument', error: error.message });
  }
});

// POST vote on argument
router.post('/:debateId/arguments/:argumentId/vote', auth, async (req, res) => {
  try {
    const { voteType } = req.body; // 'upvote' or 'downvote'
    if (!['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({ message: 'Vote type must be upvote or downvote' });
    }

    const debate = await Debate.findById(req.params.debateId);
    if (!debate) return res.status(404).json({ message: 'Debate not found' });

    const argument = debate.arguments.id(req.params.argumentId);
    if (!argument) return res.status(404).json({ message: 'Argument not found' });

    if (argument.author.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot vote on your own argument' });
    }

    // Remove existing votes from this user
    argument.votes.upvotes = argument.votes.upvotes.filter(id => !id.equals(req.user._id));
    argument.votes.downvotes = argument.votes.downvotes.filter(id => !id.equals(req.user._id));

    // Add new vote
    if (voteType === 'upvote') {
      argument.votes.upvotes.push(req.user._id);
    } else {
      argument.votes.downvotes.push(req.user._id);
    }

    argument.score = argument.votes.upvotes.length - argument.votes.downvotes.length;
    await debate.save();

    // Update author reputation
    const repChange = voteType === 'upvote' ? 2 : -1;
    await User.findByIdAndUpdate(argument.author, {
      $inc: { 'reputation.points': repChange }
    });

    res.json({
      message: 'Vote recorded',
      score: argument.score,
      upvotes: argument.votes.upvotes.length,
      downvotes: argument.votes.downvotes.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to vote' });
  }
});

// POST report argument
router.post('/:debateId/arguments/:argumentId/report', auth, async (req, res) => {
  try {
    const { reason } = req.body;
    const debate = await Debate.findById(req.params.debateId);
    if (!debate) return res.status(404).json({ message: 'Debate not found' });

    const argument = debate.arguments.id(req.params.argumentId);
    if (!argument) return res.status(404).json({ message: 'Argument not found' });

    if (!argument.reports) argument.reports = [];
    argument.reports.push({
      reportedBy: req.user._id,
      reason: reason || 'inappropriate',
      reportedAt: new Date()
    });

    await debate.save();
    res.json({ message: 'Argument reported successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to report argument' });
  }
});

// DELETE argument (moderator/admin or author)
router.delete('/:debateId/arguments/:argumentId', auth, async (req, res) => {
  try {
    const debate = await Debate.findById(req.params.debateId);
    if (!debate) return res.status(404).json({ message: 'Debate not found' });

    const argument = debate.arguments.id(req.params.argumentId);
    if (!argument) return res.status(404).json({ message: 'Argument not found' });

    const isAuthor = argument.author.equals(req.user._id);
    const isMod = ['moderator', 'admin'].includes(req.user.role);

    if (!isAuthor && !isMod) {
      return res.status(403).json({ message: 'Not authorized to delete this argument' });
    }

    argument.deleteOne();
    await debate.save();
    res.json({ message: 'Argument removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete argument' });
  }
});

module.exports = router;