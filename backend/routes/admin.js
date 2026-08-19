// backend/routes/admin.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Challenge = require("../models/Challenge");
const { auth } = require("../middleware/auth");

// ---------- Admin Middleware ----------
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ msg: "Admins only" });
  next();
}

// ---------- GET all pending proofs ----------
router.get("/proofs", auth, adminOnly, async (req, res) => {
  try {
    // Find users with pending proofs and populate challenge title
    const users = await User.find({ "proofs.status": "Pending" })
      .select("name email proofs")
      .populate("proofs.challengeId", "title");

    // Map proofs to include populated challenge
    const pendingUsers = users.map(u => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      proofs: u.proofs
        .filter(p => p.status === "Pending")
        .map(p => ({
          _id: p._id,
          filePath: p.filePath,
          status: p.status,
          challenge: p.challengeId // populated challenge
        }))
    })).filter(u => u.proofs.length > 0);

    res.json(pendingUsers);
  } catch (err) {
    console.error("🔥 Error fetching proofs:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ---------- APPROVE / REJECT proof ----------
router.post("/proofs/:userId/:proofId/:action", auth, adminOnly, async (req, res) => {
  const { userId, proofId, action } = req.params;
  console.log("📌 Admin Action:", { userId, proofId, action });

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ msg: "User not found" });

    const proof = user.proofs.id(proofId);
    if (!proof) return res.status(404).json({ msg: "Proof not found" });

    // Find the related challenge for reward
    const challenge = await Challenge.findById(proof.challengeId);

    if (action === "approve") {
      proof.status = "Approved"; // ✅ Correct enum value

      // Reward only if not already completed
      if (challenge && !user.completedChallenges.some(c => c.challengeId.toString() === challenge._id.toString())) {
        user.ecoCoins += challenge.eCoins;
        user.completedChallenges.push({ challengeId: challenge._id, date: new Date() });
      }

      await user.save();
      return res.json({ success: true, msg: "✅ Proof approved successfully", ecoCoins: user.ecoCoins });

    } else if (action === "reject") {
      proof.status = "Rejected"; // ✅ Correct enum value
      await user.save();
      return res.json({ success: true, msg: "❌ Proof rejected successfully" });
    } else {
      return res.status(400).json({ success: false, msg: "Invalid action" });
    }

  } catch (err) {
    console.error("🔥 Admin error:", err);
    res.status(500).json({ success: false, msg: "Server error" });
  }
});

module.exports = router;
