const mongoose = require('mongoose');

async function diag() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const SampleRequest = mongoose.model('SampleRequest', new mongoose.Schema({ dealId: mongoose.Schema.Types.ObjectId, status: String }));
  const reqs = await SampleRequest.find({});
  console.log("All Sample Requests:");
  reqs.forEach(r => console.log(`ID: ${r._id}, DealID: ${r.dealId}, Status: ${r.status}`));
  process.exit();
}
diag();
