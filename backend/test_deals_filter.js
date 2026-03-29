const mongoose = require('mongoose');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const Deal = mongoose.model('Deal', new mongoose.Schema({ status: String, requirementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Requirement' }, quoteId: mongoose.Schema.Types.ObjectId }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId, product: String }));

  const deals = await Deal.find().populate('requirementId');
  
  // Simulated user ID for import@import.com (from previous audit: 69b3d76823f2bb4050edbf89)
  const userId = "69b3d76823f2bb4050edbf89";

  console.log("--- ALL DEALS IN DB ---");
  deals.forEach(d => {
    console.log(`ID: ${d._id}, Status: ${d.status}, Owner: ${d.requirementId ? d.requirementId.createdBy : 'N/A'}`);
  });

  const filteredDeals = deals.filter(deal => {
     if (!deal.requirementId) return true; 
     const isOwner = deal.requirementId.createdBy.toString() === userId;
     const isSecured = !["supplier_selected", "sample_requested", "sample_sent", "sample_rejected"].includes(deal.status);
     return isOwner && isSecured;
  });

  console.log("\n--- FILTERED DEALS (IMPORTER) ---");
  filteredDeals.forEach(d => {
    console.log(`ID: ${d._id}, Status: ${d.status}`);
  });

  process.exit();
}
test();
