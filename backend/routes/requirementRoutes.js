const express = require("express");
const router = express.Router();
const Requirement = require("../models/Requirement");
const authMiddleware = require("../middleware/authMiddleware");

/*
-----------------------------------
POST REQUIREMENT
POST /api/requirements
-----------------------------------
*/

router.post("/", authMiddleware, async (req, res) => {

  try {

    const { product, quantity, country, description } = req.body;

    const requirement = new Requirement({
      product,
      quantity,
      country,
      description,
      createdBy: req.user.id
    });

    await requirement.save();

    res.json({
      message: "Requirement posted successfully"
    });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});


/*
-----------------------------------
GET ALL REQUIREMENTS (Admin View - Includes Deleted)
GET /api/requirements/admin/all
-----------------------------------
*/
router.get("/admin/all", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized. Admin access required." });
    }
    console.log(`[REQ] GET /api/requirements/admin/all - Fetching all requirements including deleted`);
    
    const requirements = await Requirement.find()
      .populate("createdBy", "companyName email")
      .sort({ createdAt: -1 });

    res.json(requirements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
GET ALL REQUIREMENTS
GET /api/requirements
-----------------------------------
*/

router.get("/", async (req, res) => {

  try {
    console.log(`[REQ] GET /api/requirements - Fetching active requirements`);

    const requirements = await Requirement.find({ status: { $ne: "deleted" } })
      .populate("createdBy", "companyName email")
      .sort({ createdAt: -1 });

    res.json(requirements);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

/*
-----------------------------------
GET MY REQUIREMENTS (Importer)
GET /api/requirements/my-requirements
-----------------------------------
*/

router.get("/my-requirements", authMiddleware, async (req, res) => {

  try {

    // For the importer's own dashboard, we return both active and deleted requirements
    // so they can see their trade history.
    const requirements = await Requirement.find({ createdBy: req.user.id }).sort({ createdAt: -1 });

    res.json(requirements);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});

/*
-----------------------------------
UPDATE REQUIREMENT
PUT /api/requirements/:id
-----------------------------------
*/
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { product, quantity, country, description } = req.body;
    const requirement = await Requirement.findById(req.params.id);

    if (!requirement) {
      return res.status(404).json({ message: "Requirement not found" });
    }

    if (requirement.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to edit this requirement" });
    }

    requirement.product = product || requirement.product;
    requirement.quantity = quantity || requirement.quantity;
    requirement.country = country || requirement.country;
    requirement.description = description || requirement.description;

    await requirement.save();
    res.json({ message: "Requirement updated successfully", requirement });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/*
-----------------------------------
DELETE REQUIREMENT
DELETE /api/requirements/:id
-----------------------------------
*/
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    console.log(`Deleting requirement ${req.params.id} for user ${req.user.id}`);
    const requirement = await Requirement.findById(req.params.id);

    if (!requirement) {
      console.log(`Requirement ${req.params.id} not found`);
      return res.status(404).json({ message: "Requirement not found" });
    }

    if (requirement.createdBy.toString() !== req.user.id && req.user.role !== "admin") {
      console.log(`Unauthorized delete attempt: req.user.id=${req.user.id}, role=${req.user.role}, createdBy=${requirement.createdBy}`);
      return res.status(403).json({ message: "Not authorized to delete this requirement" });
    }

    await Requirement.findByIdAndUpdate(req.params.id, { status: "deleted" });
    console.log(`Requirement ${req.params.id} soft deleted successfully`);
    res.json({ message: "Requirement deleted successfully" });
  } catch (error) {
    console.error(`Error deleting requirement: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;