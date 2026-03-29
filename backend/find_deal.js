const mongoose = require('mongoose');

async function find() {
  await mongoose.connect('mongodb://127.0.0.1:27017/tradeDB');
  const User = mongoose.model('User', new mongoose.Schema({ email: String }));
  const Deal = mongoose.model('Deal', new mongoose.Schema({ status: String, requirementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Requirement' }, quoteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote' } }));
  const Requirement = mongoose.model('Requirement', new mongoose.Schema({ createdBy: mongoose.Schema.Types.ObjectId, product: String }));
  const Quote = mongoose.model('Quote', new mongoose.Schema({ supplierId: mongoose.Schema.Types.ObjectId }));

  const user = await User.findOne({ email: 'imp@test.com' });
  console.log(`User ID (imp@test.com): ${user ? user._id : 'Not found'}`);
  
  if (user) {
    const deals = await Deal.find({}).populate('requirementId').populate('quoteId');
    const myDeals = deals.filter(d => d.requirementId && d.requirementId.createdBy && d.requirementId.createdBy.toString() === user._id.toString());
    console.log(`\nDeals owned by imp@test.com: ${myDeals.length}`);
    myDeals.forEach(d => {
      console.log(`Deal ID: ${d._id}, Status: ${d.status}, Product: ${d.requirementId.product}, ExporterID: ${d.quoteId ? d.quoteId.supplierId : 'N/A'}`);
    });
  }
  process.exit();
}
find();
