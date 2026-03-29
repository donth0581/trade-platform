const mongoose = require("mongoose");

const sampleRequestSchema = new mongoose.Schema({
  dealId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Deal",
    required: true
  },
  importerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  exporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: ["requested", "options_provided", "option_selected", "paid", "shipped", "received", "rejected"],
    default: "requested"
  },
  options: [{
    title: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String }
  }],
  selectedOptionIndex: {
    type: Number,
    default: -1
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid"],
    default: "pending"
  },
  trackingInfo: {
    courierName: { type: String },
    trackingNumber: { type: String },
    shippedAt: { type: Date }
  },
  review: {
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String },
    createdAt: { type: Date, default: Date.now }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

sampleRequestSchema.pre("save", async function() {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model("SampleRequest", sampleRequestSchema);
