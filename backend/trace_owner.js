const mongoose = require('mongoose');

async function find() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const Deal = mongoose.model('Deal', new mongoose.Schema({ status: String, requirementId: mongoose.Schema.Types.ObjectId }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId, product: String }));
  const User = mongoose.model('User', new mongoose.Schema({ email: String }));

  const deal = await Deal.findById("69b6674da328c2736124af3d");
  if (deal) {
    const req = await Requirement.findById(deal.requirementId);
    if (req) {
       const user = await User.findById(req.createdBy);
       console.log(`Deal Owner Email: ${user ? user.email : 'Unknown'}`);
    } else {
       console.log("Requirement not found for deal");
    }
  } else {
    console.log("Deal not found");
  }
  process.exit();
}
find();
