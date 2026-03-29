const mongoose = require('mongoose');

async function diag() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const Deal = mongoose.model('Deal', new mongoose.Schema({ status: String, requirementId: mongoose.Schema.Types.ObjectId }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId }));
  const User = mongoose.model('User', new mongoose.Schema({ email: String }));

  const deal = await Deal.findById("69b6674da328c2736124af3d").populate('requirementId');
  if (deal && deal.requirementId) {
    const owner = await User.findById(deal.requirementId.createdBy);
    console.log(`Deal: ${deal._id}, Status: ${deal.status}, Owner Email: ${owner ? owner.email : 'Unknown'}`);
  } else {
    console.log("Deal or Requirement not found");
  }
  process.exit();
}
diag();
