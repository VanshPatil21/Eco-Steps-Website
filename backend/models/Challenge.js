const mongoose = require('mongoose');

const ChallengeSchema = new mongoose.Schema({
  title:           { type: String, required: true, unique: true },
  description:     { type: String, required: true },
  expectedKeyword: { type: String, required: true },
  eCoins:          { type: Number, required: true },

  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
  category:   { type: String, default: 'General' },
  image:      { type: String, default: '' },
  type:       { type: String, enum: ['Daily', 'Weekly'], default: 'Daily' },

  // Which day-set this challenge belongs to (0–99, 5 per day = 500 total)
  dayIndex: { type: Number, required: true, default: 0 },

  completedCount: { type: Number, default: 0 },
  createdAt:      { type: Date, default: Date.now }
});

module.exports = mongoose.model('Challenge', ChallengeSchema);
