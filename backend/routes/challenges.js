const express   = require('express');
const router    = express.Router();
const multer    = require('multer');
const path      = require('path');
const User      = require('../models/User');
const Challenge = require('../models/Challenge');
const { auth }  = require('../middleware/auth');

// ── Multer storage ───────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// ── Helper: check if all 5 tasks for a dayIndex are Approved ────────
async function allDoneForDay(user, dayIndex) {
  const dayChallenges = await Challenge.find({ dayIndex }).lean();
  if (!dayChallenges.length) return false;
  return dayChallenges.every(ch =>
    user.proofs.some(p =>
      p.challengeId.toString() === ch._id.toString() && p.status === 'Approved'
    )
  );
}

// ── GET /api/challenges/daily ────────────────────────────────────────
// Returns user's current 5 daily challenges.
// Auto-advances to the next day-set once all 5 are Approved.
router.get('/daily', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const MAX_DAY = 19; // 20 day-sets (0–19) × 5 = 100 tasks

    // Auto-advance if all 5 tasks for current day are approved
    if (await allDoneForDay(user, user.currentDayIndex)) {
      user.currentDayIndex = user.currentDayIndex >= MAX_DAY ? 0 : user.currentDayIndex + 1;
      user.dayAssignedAt   = new Date();
      await user.save();
    }

    const challenges = await Challenge.find({ dayIndex: user.currentDayIndex }).lean();

    // Attach proof status per challenge for this user
    const enriched = challenges.map(ch => {
      const proof = user.proofs.find(p => p.challengeId.toString() === ch._id.toString());
      return {
        ...ch,
        proofStatus: proof?.status    || null,
        submittedAt: proof?.submittedAt || null
      };
    });

    // Count how many are approved so far today
    const approvedCount = enriched.filter(c => c.proofStatus === 'Approved').length;

    res.json({
      dayIndex:      user.currentDayIndex,
      dayNumber:     user.currentDayIndex + 1,   // 1-based label
      dayAssignedAt: user.dayAssignedAt,
      totalDays:     MAX_DAY + 1,
      approvedCount,
      challenges:    enriched
    });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ── GET /api/challenges (all — kept for admin) ───────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const challenges = await Challenge.find().lean();
    res.json(challenges);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ── POST /api/challenges/submit-proof ───────────────────────────────
router.post('/submit-proof', auth, upload.single('proof'), async (req, res) => {
  const { challengeId } = req.body;
  if (!req.file) return res.status(400).json({ success: false, msg: 'No file uploaded' });

  try {
    const user      = await User.findById(req.user.id);
    const challenge = await Challenge.findById(challengeId);
    if (!user || !challenge)
      return res.status(400).json({ success: false, msg: 'Invalid user or challenge' });

    // Prevent duplicate pending/approved submissions
    const already = user.proofs.find(p =>
      p.challengeId.toString() === challengeId &&
      (p.status === 'Pending' || p.status === 'Approved')
    );
    if (already)
      return res.status(400).json({ success: false, msg: 'Already submitted for this challenge' });

    user.proofs.push({
      challengeId: challenge._id,
      filePath:    req.file.path,
      status:      'Pending',
      submittedAt: new Date()
    });
    await user.save();

    res.json({ success: true, msg: 'Proof uploaded! Awaiting admin approval.' });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
});

module.exports = router;
