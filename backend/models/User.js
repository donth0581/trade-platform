const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  country: String,
  role: {
    type: String,
    enum: ["importer", "exporter", "admin"],
    required: true
  },
  products: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  // Verification Fields
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  otpVerification: {
    code: String,
    expiresAt: Date
  },
  resetPasswordOtp: {
    code: String,
    expiresAt: Date
  },
  isResetVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: ["not_submitted", "pending", "verified", "rejected"],
    default: "not_submitted"
  },
  verificationDocuments: {
    identityCard: String,
    importExportId: String,
    tradeLicense: String, // Optional
    businessRegistration: String,
    businessAddress: String
  },
  profilePhoto: {
    type: String,
    default: null
  }
});

module.exports = mongoose.model("User", userSchema);