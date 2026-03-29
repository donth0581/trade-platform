const mongoose = require('mongoose');

async function audit() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const User = mongoose.model('User', new mongoose.Schema({ email: String, role: String }));
  const Deal = mongoose.model('Deal', new mongoose.Schema({ status: String, requirementId: mongoose.Schema.Types.ObjectId }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId, product: String }));

  const users = await User.find({});
  console.log("--- USERS ---");
  users.forEach(u => console.log(`${u.email} (${u.role}): ${u._id}`));

  const reqs = await Requirement.find({});
  console.log("\n--- REQUIREMENTS ---");
  reqs.forEach(r => console.log(`${r.product}: ${r._id} (CreatedBy: ${r.createdBy})`));

  const deals = await Deal.find({});
  console.log("\n--- DEALS ---");
  deals.forEach(d => console.log(`Deal ${d._id}: Status=${d.status}, Req=${d.requirementId}`));

  process.exit();
}
audit();
