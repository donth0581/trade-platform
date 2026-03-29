const mongoose = require('mongoose');

async function audit() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const User = mongoose.model('User', new mongoose.Schema({ email: String, role: String }));
  const Deal = mongoose.model('Deal', new mongoose.Schema({ status: String, requirementId: mongoose.Schema.Types.ObjectId }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId, product: String }));

  const users = await User.find({});
  console.log("Users:");
  users.forEach(u => console.log(`ID: ${u._id}, Email: ${u.email}, Role: ${u.role}`));

  const reqs = await Requirement.find({});
  console.log("\nRequirements:");
  reqs.forEach(r => console.log(`ID: ${r._id}, Product: ${r.product}, CreatedBy: ${r.createdBy}`));

  const deals = await Deal.find({});
  console.log("\nDeals:");
  deals.forEach(d => console.log(`ID: ${d._id}, Status: ${d.status}, ReqID: ${d.requirementId}`));

  process.exit();
}
audit();
