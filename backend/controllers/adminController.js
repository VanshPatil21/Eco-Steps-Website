// backend/controllers/adminController.js
const User = require("../models/User");

// GET /api/admin/proofs
async function getProofs(req, res) {
  try {
    // Fetch all users and populate their challenge references inside proofs
    const users = await User.find()
      .populate({
        path: "proofs.challenge", // populate challenge info
        select: "title description eCoins"
      });

    // Optional: only keep pending proofs
    const pendingProofs = users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      proofs: user.proofs.filter(p => p.status === "Pending")
    })).filter(u => u.proofs.length > 0);

    res.json(pendingProofs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
}

module.exports = { getProofs };
