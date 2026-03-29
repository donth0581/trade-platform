const mongoose = require("mongoose");

const quoteSchema = new mongoose.Schema({

  requirementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Requirement",   // THIS IS VERY IMPORTANT
    required: true
  },

  price: {
    type: String,
    required: true
  },

  message: {
    type: String
  },

  shipmentDays: {
    type: String, // String to allow '5-7 days' or just numbers
    required: false
  },

  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"],
    default: "pending"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

module.exports = mongoose.model("Quote", quoteSchema);