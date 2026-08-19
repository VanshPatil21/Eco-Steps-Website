const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },

  ecoCoins: { type: Number, default: 0 },

  completedChallenges: [{
    challengeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge' },
    date:        { type: Date, default: Date.now }
  }],

  proofs: [{
    challengeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge' },
    filePath:    String,
    submittedAt: { type: Date, default: Date.now },
    status:      { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }
  }],

  profileImage: { type: String, default: '' },
  streak:       { type: Number, default: 0 },
  lastChallengeDate: { type: Date },
  joined: { type: Date, default: Date.now },
  role:   { type: String, enum: ['user', 'admin'], default: 'user' },

  // ── Daily challenge rotation tracking ──
  // Which day-set (0–99) the user is currently on
  currentDayIndex: { type: Number, default: 0 },
  // Date when the current day-set was assigned (so we can show "Day X")
  dayAssignedAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
