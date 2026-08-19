const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// ---------- GET user profile ----------
router.get('/:id', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id) return res.status(403).json({ msg: 'Unauthorized' });
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ---------- GET user history ----------
router.get('/:id/history', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id) return res.status(403).json({ msg: 'Unauthorized' });

    const user = await User.findById(req.params.id).populate('proofs.challengeId', 'title eCoins').lean();
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const transactions = user.proofs.map(p => ({
      date: p.submittedAt,
      task: p.challengeId ? p.challengeId.title : 'Unknown',
      coins: p.challengeId ? p.challengeId.eCoins : 0
    })).sort((a,b) => new Date(b.date) - new Date(a.date));

    res.json(transactions);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;
