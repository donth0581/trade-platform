const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const authMiddleware = require("../middleware/authMiddleware");

/*
--------------------------------
Create Message
POST /api/messages
--------------------------------
*/
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { dealId, text } = req.body;

    const message = new Message({
      dealId,
      sender: req.user.id,
      text
    });

    await message.save();

    // Update the lastMessage field in the Deal
    const mongoose = require("mongoose");
    const Deal = mongoose.model("Deal");
    await Deal.findByIdAndUpdate(dealId, { lastMessage: message._id });

    res.json({ message: "Message sent successfully", msg: message });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Get Conversations (Deals with messages)
GET /api/messages/conversations
--------------------------------
*/
router.get("/conversations", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("Fetching conversations for user:", userId);
    
    const mongoose = require("mongoose");
    const Deal = mongoose.model("Deal");

    // Find deals where user is either importer (requirement owner) or exporter (quote owner)
    const deals = await Deal.find({})
      .populate({
        path: "requirementId",
        select: "product createdBy quantity country",
        populate: { path: "createdBy", select: "companyName profilePhoto" }
      })
      .populate({
        path: "quoteId",
        select: "supplierId price",
        populate: { path: "supplierId", select: "companyName profilePhoto" }
      })
      .populate("lastMessage");

    console.log(`Found ${deals.length} total deals. Filtering for user participation...`);

    // Filter deals where user is a participant
    const userConversations = deals.filter(deal => {
      const isImporter = deal.requirementId?.createdBy?.toString() === userId;
      const isExporter = deal.quoteId?.supplierId?.toString() === userId;
      return isImporter || isExporter;
    });

    console.log(`Returning ${userConversations.length} conversations for user.`);
    res.json(userConversations);
  } catch (error) {
    console.error("CONVERSATIONS_ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Get Messages by Deal
GET /api/messages/:dealId
--------------------------------
*/
router.get("/:dealId", authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find({ dealId: req.params.dealId })
      .populate("sender", "companyName role profilePhoto")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
