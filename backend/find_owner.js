const mongoose = require('mongoose');

async function find() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const User = mongoose.model('User', new mongoose.Schema({ email: String, role: String }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId, product: String }));

  const req = await Requirement.findOne({});
  if (req) {
    const user = await User.findById(req.createdBy);
    console.log(`Requirement Product: ${req.product}`);
    console.log(`Owner Email: ${user ? user.email : 'Unknown'}`);
    console.log(`Owner ID: ${req.createdBy}`);
  } else {
    console.log("No requirements found at all.");
  }
  process.exit();
}
find();
