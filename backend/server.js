require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

// Register Models
require("./models/User");
require("./models/Requirement");
require("./models/Quote");
require("./models/Deal");
require("./models/Message");
require("./models/SampleRequest");
require("./models/CommunityMessage");

/*
-----------------------------------
Import Routes
-----------------------------------
*/

const authRoutes = require("./routes/authRoutes");
const requirementRoutes = require("./routes/requirementRoutes");
const quoteRoutes = require("./routes/quoteRoutes");
const dealRoutes = require("./routes/dealRoutes");
const messageRoutes = require("./routes/messageRoutes");
const sampleRequestRoutes = require("./routes/sampleRequestRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const verificationRoutes = require("./routes/verificationRoutes");
const aiRoutes = require("./routes/aiRoutes");
const communityRoutes = require("./routes/communityRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

console.log("Auth routes loaded");

/*
-----------------------------------
Create Express App
-----------------------------------
*/

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "uploads", "profiles");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

/*
-----------------------------------
MongoDB Connection
-----------------------------------
*/

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tradeDB")
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err);
  });

/*
-----------------------------------
API Routes
-----------------------------------
*/

// Authentication
app.use("/api/auth", authRoutes);

// Buyer Requirements (RFQ)
app.use("/api/requirements", requirementRoutes);

// Supplier Quotes
app.use("/api/quotes", quoteRoutes);

// Deals
app.use("/api/deals", dealRoutes);

// Messages
app.use("/api/messages", messageRoutes);

// Dashboard Stats
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/verification", verificationRoutes);

// Sample Requests
app.use("/api/sample-requests", sampleRequestRoutes);

// AI Features
app.use("/api/ai", aiRoutes);

// Trade Community
app.use("/api/community", communityRoutes);

// Analytics & Heatmap
app.use("/api/analytics", analyticsRoutes);

/*
-----------------------------------
Test Route
-----------------------------------
*/

app.get("/", (req, res) => {
  console.log("ROOT ROUTE HIT - TIME:", new Date().toLocaleTimeString());
  res.send("Trade Platform API Running");
});

/*
-----------------------------------
Start Server
-----------------------------------
*/

const PORT = process.env.PORT || 5000;

// Global error handler
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR HANDLER:", err);
  res.status(500).json({ error: err.message, stack: err.stack });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});