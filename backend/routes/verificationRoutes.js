const express = require("express");
const router = express.Router();
const User = require("../models/User");

/*
-----------------------------------
SUBMIT VERIFICATION DOCUMENTS
POST /api/verification/submit
-----------------------------------
*/
// Note: In a real app, use multer for file uploads.
// Here we simulate document submission.
router.post("/submit", async (req, res) => {
  try {
    const { userId, documents } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.verificationDocuments = {
      ...user.verificationDocuments,
      ...documents
    };
    user.verificationStatus = "pending";

    await user.save();

    res.json({ 
      message: "Verification documents submitted successfully",
      status: "pending"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
GET VERIFICATION STATUS
GET /api/verification/status/:userId
-----------------------------------
*/
router.get("/status/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      status: user.verificationStatus,
      isEmailVerified: user.isEmailVerified
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const authMiddleware = require("../middleware/authMiddleware");

/*
-----------------------------------
LIST PENDING VERIFICATIONS
GET /api/verification/pending
-----------------------------------
*/
router.get("/pending", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    const users = await User.find({ verificationStatus: "pending" }).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
APPROVE/REJECT VERIFICATION
PATCH /api/verification/verify/:userId
-----------------------------------
*/
router.patch("/verify/:userId", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    const { status } = req.body; // "verified" or "rejected"
    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.verificationStatus = status;
    await user.save();

    res.json({ message: `User verification status updated to ${status}`, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
