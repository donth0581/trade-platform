const express = require("express");
const router = express.Router();

const Deal = require("../models/Deal");
const authMiddleware = require("../middleware/authMiddleware");

/*
--------------------------------
Create Deal
POST /api/deals
--------------------------------
*/

router.post("/", authMiddleware, async (req, res) => {

  try {

    const { requirementId, quoteId } = req.body;

    const deal = new Deal({
      requirementId,
      quoteId
    });

    await deal.save();
    console.log("Deal created:", deal._id, "for quote:", quoteId);

    // Mark the quote as accepted
    const Quote = require("../models/Quote");
    const updatedQuote = await Quote.findByIdAndUpdate(quoteId, { status: "accepted" }, { new: true });
    
    if (updatedQuote) {
      console.log("Quote status updated to accepted:", updatedQuote._id);
    } else {
      console.error("Failed to find/update quote with ID:", quoteId);
    }

    res.json({
      message: "Deal created successfully",
      deal
    });

  } catch (error) {

    res.status(500).json({
      error: error.message
    });

  }

});


/*
--------------------------------
Get All Deals
GET /api/deals
--------------------------------
*/

router.get("/", authMiddleware, async (req, res) => {

  try {
    console.log(`[DEAL] GET /api/deals - Request by: ${req.user.id} (${req.user.role})`);

    let deals = await Deal.find()
      .populate({
        path: "requirementId",
        populate: { path: "createdBy", select: "companyName email" }
      })
      .populate({
        path: "quoteId",
        populate: { path: "supplierId", select: "companyName email" }
      })
      .populate("lastMessage")
      .sort({ createdAt: -1 });

    if (req.user.role === "admin") {
      // Admin sees everything
    } else if (req.user.role === "importer") {
      deals = deals.filter(deal => {
        if (!deal.requirementId) return true; 
        const isOwner = deal.requirementId.createdBy?._id?.toString() === req.user.id || deal.requirementId.createdBy?.toString() === req.user.id;
        // Hide deals that haven't reached deal_secured status
        const isSecured = !["supplier_selected", "sample_requested", "sample_sent", "sample_rejected"].includes(deal.status);
        return isOwner && isSecured;
      });
    } else if (req.user.role === "exporter") {
      deals = deals.filter(deal => {
        const isSupplier = deal.quoteId && (deal.quoteId.supplierId?._id?.toString() === req.user.id || deal.quoteId.supplierId?.toString() === req.user.id);
        // Hide deals that haven't reached deal_secured status
        const isSecured = !["supplier_selected", "sample_requested", "sample_sent", "sample_rejected"].includes(deal.status);
        return isSupplier && isSecured;
      });
    }

    res.json(deals);

  } catch (error) {

    res.status(500).json({
      error: error.message
    });

  }

});

/*
--------------------------------
Update Deal Status
PATCH /api/deals/:id/status
--------------------------------
*/

router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    
// Valid statuses from model
    const validStatuses = [
      "supplier_selected", 
      "sample_requested", 
      "sample_sent", 
      "sample_rejected", 
      "deal_secured",
      "invoice_provided",
      "payment_pending",
      "payment_on_hold",
      "shipped",
      "delivered",
      "payment_released",
      "deal_closed",
      "dispute_raised"
    ];
    if (!validStatuses.includes(status)) {
      console.log(`- Status update FAILED: "${status}" is not in validStatuses list:`, validStatuses);
      return res.status(400).json({ 
        message: "Invalid status transition", 
        received: status,
        validOptions: validStatuses 
      });
    }

    const deal = await Deal.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ message: "Deal not found" });
    }
    
    // In a real app we might check if user is the importer or exporter for this deal before updating
    // For MVP, we proceed
    deal.status = status;
    await deal.save();

    res.json({ message: "Deal status updated", deal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Provide Invoice (Exporter)
PATCH /api/deals/:id/invoice
--------------------------------
*/
router.patch("/:id/invoice", authMiddleware, async (req, res) => {
  try {
    const { invoiceLink, totalAmount } = req.body;
    const deal = await Deal.findByIdAndUpdate(
      req.params.id, 
      { 
        invoiceLink, 
        totalAmount, 
        status: "invoice_provided" 
      }, 
      { new: true }
    );
    res.json({ message: "Invoice provided successfully", deal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Pay to Escrow (Importer)
PATCH /api/deals/:id/pay
--------------------------------
*/
router.patch("/:id/pay", authMiddleware, async (req, res) => {
  try {
    const deal = await Deal.findByIdAndUpdate(
      req.params.id, 
      { status: "payment_on_hold" }, 
      { new: true }
    );
    res.json({ message: "Payment secured in escrow", deal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Add Live Status / Tracking (Exporter)
PATCH /api/deals/:id/live-status
--------------------------------
*/
router.patch("/:id/live-status", authMiddleware, async (req, res) => {
  try {
    const { message, location } = req.body;
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ message: "Deal not found" });

    deal.trackingUpdates.push({ message, location });
    // Auto-escalate status to shipped if it was just on hold and first tracking added
    if (deal.status === "payment_on_hold") {
      deal.status = "shipped";
    }
    await deal.save();

    res.json({ message: "Tracking updated live", deal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Confirm Receipt (Importer)
PATCH /api/deals/:id/receive
--------------------------------
*/
router.patch("/:id/receive", authMiddleware, async (req, res) => {
  try {
    const deal = await Deal.findByIdAndUpdate(
      req.params.id, 
      { status: "payment_released" }, 
      { new: true }
    );
    res.json({ message: "Receipt confirmed. Payment executing to exporter.", deal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Add Review
PATCH /api/deals/:id/review
--------------------------------
*/
router.patch("/:id/review", authMiddleware, async (req, res) => {
  try {
    const { rating, comment, role } = req.body; // role: 'importer' or 'exporter'
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ message: "Deal not found" });

    if (role === "importer") {
      deal.importerReview = { rating, comment, date: new Date() };
    } else {
      deal.exporterReview = { rating, comment, date: new Date() };
    }
    
    await deal.save();
    res.json({ message: "Review added successfully", deal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Diagnostic route
router.get("/debug/all", authMiddleware, async (req, res) => {
  const allDeals = await Deal.find().populate("requirementId").populate("quoteId");
  const Requirement = require("../models/Requirement");
  const allReqs = await Requirement.find();
  res.json({ deals: allDeals, requirements: allReqs, user: req.user });
});

module.exports = router;