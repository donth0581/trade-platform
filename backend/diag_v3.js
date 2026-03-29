const mongoose = require("mongoose");
const Deal = require("./models/Deal");
const Requirement = require("./models/Requirement");

async function diag() {
  await mongoose.connect("mongodb://127.0.0.1:27017/tradeDB");
  const deals = await Deal.find().lean();
  const reqs = await Requirement.find({ status: { $ne: "deleted" } }).lean();
  const allReqs = await Requirement.find().lean();
  
  console.log("DEALS:", JSON.stringify(deals, null, 2));
  console.log("NON-DELETED REQS:", JSON.stringify(reqs, null, 2));
  console.log("ALL REQS:", JSON.stringify(allReqs, null, 2));
  process.exit(0);
}
diag();
