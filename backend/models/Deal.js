const mongoose = require("mongoose");

const dealSchema = new mongoose.Schema({

  requirementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Requirement",
    required: true
  },

  quoteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Quote",
    required: true
  },

  status: {
    type: String,
    enum: [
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
    ],
    default: "supplier_selected"
  },

  invoiceLink: {
    type: String
  },
  
  totalAmount: {
    type: Number
  },

  trackingUpdates: [{
    message: String,
    location: String,
    date: { type: Date, default: Date.now }
  }],

  importerReview: {
    rating: Number,
    comment: String,
    date: Date
  },

  exporterReview: {
    rating: Number,
    comment: String,
    date: Date
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Message"
  }

});

module.exports = mongoose.model("Deal", dealSchema);