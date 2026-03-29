const express = require("express");
const router = express.Router();

const Quote = require("../models/Quote");
const authMiddleware = require("../middleware/authMiddleware");

/*
--------------------------------
Submit Quote
POST /api/quotes
--------------------------------
*/

router.post("/", authMiddleware, async (req, res) => {

  try {
    const { requirementId, price, message, shipmentDays } = req.body;
    console.log("Submitting quote for supplier:", req.user.id);
    console.log("Requirement ID:", requirementId);

    const quote = new Quote({
      requirementId,
      price,
      message,
      shipmentDays,
      supplierId: req.user.id
    });

    await quote.save();
    console.log("Quote saved successfully:", quote._id);

    res.json({
      message: "Quote submitted successfully",
      quote
    });

  } catch (error) {
    console.error("Quote POST error:", error);
    res.status(500).json({
      error: error.message
    });

  }

});


/*
--------------------------------
Get ALL Quotes
GET /api/quotes
--------------------------------
*/

router.get("/", async (req, res) => {

  try {

    const quotes = await Quote.find()
      .populate("requirementId")   // fetch product info
      .sort({ createdAt: -1 });

    res.json(quotes);

  } catch (error) {

    res.status(500).json({
      error: error.message
    });

  }

});


/*
--------------------------------
Get Quotes for My Requirements (Importer)
GET /api/quotes/for-me
--------------------------------
*/

router.get("/for-me", authMiddleware, async (req, res) => {

  try {
    const mongoose = require("mongoose");
    console.log("Importer fetching quotes for their RFQs. User ID:", req.user.id);
    
    // Find requirements created by this user
    const Requirement = require("../models/Requirement");
    const myRequirements = await Requirement.find({ createdBy: req.user.id });
    const myReqIds = myRequirements.map(r => r._id);

    const { status } = req.query;
    const filter = { requirementId: { $in: myReqIds } };
    if (status) filter.status = status;

    const quotes = await Quote.find(filter)
      .populate("requirementId")
      .populate("supplierId", "companyName country profilePhoto")
      .sort({ createdAt: -1 });

    res.json(quotes);

  } catch (error) {
    console.error("Error in /quotes/for-me:", error);
    res.status(500).json({
      error: error.message
    });

  }

});

router.get("/my-quotes", authMiddleware, async (req, res) => {

  try {
    const mongoose = require("mongoose");
    const { status } = req.query;

    const targetId = new mongoose.Types.ObjectId(req.user.id);
    const filter = { supplierId: targetId };
    if (status) filter.status = status;

    const quotes = await Quote.find(filter)
      .populate({
        path: "requirementId",
        populate: { path: "createdBy", select: "companyName profilePhoto" }
      })
      .sort({ createdAt: -1 });
    
    res.json(quotes);

  } catch (error) {
    console.error("Error in /my-quotes:", error);
    res.status(500).json({
      error: error.message
    });

  }

});


/*
--------------------------------
Get Quotes by Requirement
GET /api/quotes/:requirementId
--------------------------------
*/

router.get("/:requirementId", async (req, res) => {

  try {

    const quotes = await Quote.find({
      requirementId: req.params.requirementId
    })
    .populate("requirementId")
    .sort({ createdAt: -1 });

    res.json(quotes);

  } catch (error) {

    res.status(500).json({
      error: error.message
    });

  }

});

router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "accepted", "rejected"];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const quote = await Quote.findByIdAndUpdate(req.params.id, { status }, { new: true });
    
    if (!quote) {
      return res.status(404).json({ message: "Quote not found" });
    }

    res.json({ message: "Quote status updated", quote });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;