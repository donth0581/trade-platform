const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/tradeDB').then(async () => {
  const Deal = require('./models/Deal');
  const count = await Deal.countDocuments();
  console.log('Total deals:', count);
  const ongoing = await Deal.countDocuments({status: { $nin: ['deal_closed', 'dispute_raised', 'sample_rejected'] }});
  console.log('Ongoing deals in query:', ongoing);
  
  const allDeals = await Deal.find({}, 'status requirementId quoteId').populate('requirementId', 'createdBy').populate('quoteId', 'supplierId');
  console.log('All deal details:', JSON.stringify(allDeals, null, 2));
  
  mongoose.disconnect();
});
