const mongoose = require("mongoose");

const requirementSchema = new mongoose.Schema({

  product: {
    type: String,
    required: true
  },

  quantity: {
    type: String,
    required: true
  },

  country: {
    type: String,
    required: true
  },

  description: {
    type: String
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  status: {
    type: String,
    enum: ["active", "deleted"],
    default: "active"
  }

});

module.exports = mongoose.model("Requirement", requirementSchema);