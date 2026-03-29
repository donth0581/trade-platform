const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/trade-platform').then(async () => {
  const Deal = require('./backend/models/Deal');
  const count = await Deal.countDocuments();
  console.log('Total deals:', count);
  const ongoing = await Deal.countDocuments({status: { $nin: ['deal_closed', 'dispute_raised', 'sample_rejected'] }});
  console.log('Ongoing deals:', ongoing);
  const allDeals = await Deal.find({}, 'status');
  console.log('All deal statuses:', allDeals);
  mongoose.disconnect();
});
