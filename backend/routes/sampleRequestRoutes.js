const express = require("express");
const router = express.Router();
const SampleRequest = require("../models/SampleRequest");
const Deal = require("../models/Deal");
const authMiddleware = require("../middleware/authMiddleware");

/*
--------------------------------
Create Sample Request
POST /api/sample-requests
--------------------------------
*/
router.post("/", authMiddleware, async (req, res) => {
  console.log("POST /api/sample-requests REACHED");
  try {
    const { dealId, exporterId } = req.body;
    
    // Check if one already exists for this deal
    const existing = await SampleRequest.findOne({ dealId });
    if (existing) {
      return res.status(400).json({ message: "Sample request already exists for this deal" });
    }

    const sampleRequest = new SampleRequest({
      dealId,
      importerId: req.user.id,
      exporterId
    });

    await sampleRequest.save();

    // Update Deal status
    await Deal.findByIdAndUpdate(dealId, { status: "sample_requested" });

    res.json({ message: "Sample request created", sampleRequest });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Get My Sample Requests
GET /api/sample-requests
--------------------------------
*/
router.get("/", authMiddleware, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "importer") {
      query = { importerId: req.user.id };
    } else {
      query = { exporterId: req.user.id };
    }

    const requests = await SampleRequest.find(query)
      .populate({
        path: "dealId",
        populate: [
          { path: "requirementId" },
          { path: "quoteId" }
        ]
      })
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Exporter Submits Options
PATCH /api/sample-requests/:id/options
--------------------------------
*/
router.patch("/:id/options", authMiddleware, async (req, res) => {
  try {
    const { options } = req.body; // Array of { title, price, description }
    
    const request = await SampleRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.options = options;
    request.status = "options_provided";
    await request.save();

    res.json({ message: "Options submitted", request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Importer Selects Option
PATCH /api/sample-requests/:id/select
--------------------------------
*/
router.patch("/:id/select", authMiddleware, async (req, res) => {
  try {
    const { optionIndex } = req.body;
    
    const request = await SampleRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.selectedOptionIndex = optionIndex;
    request.status = "option_selected";
    await request.save();

    res.json({ message: "Option selected", request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Importer Pays for Sample
PATCH /api/sample-requests/:id/pay
--------------------------------
*/
router.patch("/:id/pay", authMiddleware, async (req, res) => {
  try {
    const request = await SampleRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.paymentStatus = "paid";
    request.status = "paid";
    await request.save();

    res.json({ message: "Payment successful", request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Exporter Ships Sample
PATCH /api/sample-requests/:id/ship
--------------------------------
*/
router.patch("/:id/ship", authMiddleware, async (req, res) => {
  try {
    const { courierName, trackingNumber } = req.body;
    
    const request = await SampleRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.trackingInfo = {
      courierName,
      trackingNumber,
      shippedAt: Date.now()
    };
    request.status = "shipped";
    await request.save();

    // Update Deal status
    await Deal.findByIdAndUpdate(request.dealId, { status: "sample_sent" });

    res.json({ message: "Sample marked as shipped", request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Importer Receives Sample
PATCH /api/sample-requests/:id/receive
--------------------------------
*/
router.patch("/:id/receive", authMiddleware, async (req, res) => {
  try {
    const request = await SampleRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "received";
    await request.save();

    console.log(`[SAMPLE] Receiving sample for request: ${req.params.id}, Deal: ${request.dealId}`);
    
    // Update Deal status to deal_secured
    const updatedDeal = await Deal.findByIdAndUpdate(request.dealId, { status: "deal_secured" }, { new: true });
    console.log(`[SAMPLE] Deal status updated: ${updatedDeal?.status}`);

    res.json({ message: "Sample marked as received and Deal secured", request, deal: updatedDeal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Importer Rejects Sample
PATCH /api/sample-requests/:id/reject
--------------------------------
*/
router.patch("/:id/reject", authMiddleware, async (req, res) => {
  try {
    const request = await SampleRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "rejected";
    await request.save();

    // Update Deal status to sample_rejected
    await Deal.findByIdAndUpdate(request.dealId, { status: "sample_rejected" });

    res.json({ message: "Sample rejected", request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
--------------------------------
Importer Submits Review
PATCH /api/sample-requests/:id/review
--------------------------------
*/
router.patch("/:id/review", authMiddleware, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    const request = await SampleRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (request.status !== "received") {
      return res.status(400).json({ message: "Can only review received samples" });
    }

    request.review = {
      rating,
      comment,
      createdAt: Date.now()
    };
    
    await request.save();

    res.json({ message: "Review submitted", request });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
