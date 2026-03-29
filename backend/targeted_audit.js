const mongoose = require('mongoose');

async function audit() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const User = mongoose.model('User', new mongoose.Schema({ email: String, role: String }));
  const Deal = mongoose.model('Deal', new mongoose.Schema({ status: String, requirementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Requirement' } }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId, product: String }));

  const user = await User.findOne({ email: 'imp@test.com' });
  console.log(`User ID: ${user._id}`);

  const reqs = await Requirement.find({ createdBy: user._id });
  console.log(`Requirements found: ${reqs.length}`);
  reqs.forEach(r => console.log(`Req: ${r._id}, Product: ${r.product}`));

  const deals = await Deal.find({ requirementId: { $in: reqs.map(r => r._id) } });
  console.log(`Deals found: ${deals.length}`);
  deals.forEach(d => console.log(`Deal: ${d._id}, Status: ${d.status}`));

  process.exit();
}
audit();
