const express = require("express");
const router = express.Router();
const Requirement = require("../models/Requirement");
const Quote = require("../models/Quote");
const Message = require("../models/Message");
const Deal = require("../models/Deal");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/stats", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let activeRFQs = 0;
    let supplierQuotes = 0;
    let unreadMessages = 0;
    let profileViews = 0; // Removed placeholder
    let ongoingDealsCount = 0;

    if (role === "admin") {
      activeRFQs = await Requirement.countDocuments({ status: "active" });
      supplierQuotes = await Quote.countDocuments();
      ongoingDealsCount = await Deal.countDocuments({ 
        status: { $nin: ["deal_closed", "dispute_raised", "sample_rejected"] } 
      });
      unreadMessages = await Message.countDocuments(); 
    } else if (role === "importer") {
      activeRFQs = await Requirement.countDocuments({ createdBy: userId, status: "active" });
      const myReqs = await Requirement.find({ createdBy: userId }).select("_id");
      const myIds = myReqs.map(r => r._id);
      supplierQuotes = await Quote.countDocuments({ requirementId: { $in: myIds } });
      
      const myDeals = await Deal.find({ requirementId: { $in: myIds } }).select("_id");
      const myDealIds = myDeals.map(d => d._id);
      
      ongoingDealsCount = await Deal.countDocuments({
        _id: { $in: myDealIds },
        status: { $nin: ["deal_closed", "dispute_raised", "sample_rejected"] }
      });

      unreadMessages = await Message.countDocuments({ 
        dealId: { $in: myDealIds },
        sender: { $ne: userId }
      });
    } else {
      activeRFQs = await Requirement.countDocuments({ status: "active" });
      const myQuotes = await Quote.find({ supplierId: userId }).select("_id");
      const myQuoteIds = myQuotes.map(q => q._id);
      supplierQuotes = myQuoteIds.length;
      
      const myDeals = await Deal.find({ quoteId: { $in: myQuoteIds } }).select("_id");
      const myDealIds = myDeals.map(d => d._id);

      ongoingDealsCount = await Deal.countDocuments({
        _id: { $in: myDealIds },
        status: { $nin: ["deal_closed", "dispute_raised", "sample_rejected"] }
      });

      unreadMessages = await Message.countDocuments({ 
        dealId: { $in: myDealIds },
        sender: { $ne: userId }
      });
    }

    console.log(`[STATS] ${role} stats:`, { activeRFQs, supplierQuotes, unreadMessages, ongoingDeals: ongoingDealsCount });
    res.json({
      activeRFQs,
      supplierQuotes,
      unreadMessages,
      ongoingDeals: ongoingDealsCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
