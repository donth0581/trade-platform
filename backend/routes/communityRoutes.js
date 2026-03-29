const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const CommunityMessage = require("../models/CommunityMessage");
const User = require("../models/User");

// Middleware to check if user is verified
const requireVerified = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.verificationStatus !== "verified") {
      return res.status(403).json({ message: "Access restricted to verified users only." });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/*
-----------------------------------
Get Recent Community Messages
GET /api/community/messages
-----------------------------------
*/
router.get("/messages", authMiddleware, requireVerified, async (req, res) => {
  try {
    const messages = await CommunityMessage.find()
      .populate("sender", "companyName role country profilePhoto")
      .sort({ createdAt: -1 })
      .limit(50);
      
    res.json(messages.reverse()); // Chronological order for frontend
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
Post a Community Message
POST /api/community/messages
-----------------------------------
*/
router.post("/messages", authMiddleware, requireVerified, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "Content is required." });

    const newMessage = new CommunityMessage({
      sender: req.user.id,
      content
    });

    await newMessage.save();

    const populatedMessage = await CommunityMessage.findById(newMessage._id).populate(
      "sender", 
      "companyName role country profilePhoto"
    );

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
