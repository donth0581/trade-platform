const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/tradeDB').then(async () => {
  const User = require('./models/User');
  const admin = await User.findOne({role: 'admin'});
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({ id: admin._id, role: admin.role }, 'supersecretkey', { expiresIn: '1d' });
  
  try {
    const res = await fetch('http://localhost:5000/api/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log('STATS SUCCESS:', data);
    
    // Also test the /deals endpoint
    const dealsRes = await fetch('http://localhost:5000/api/deals', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const dealsData = await dealsRes.json();
    console.log('DEALS DATA:', JSON.stringify(dealsData, null, 2));

  } catch (err) {
    console.log('API ERROR:', err.message);
  }
  process.exit(0);
});
