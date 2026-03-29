const mongoose = require("mongoose");
const User = require("./models/User");
const Requirement = require("./models/Requirement");
const Quote = require("./models/Quote");
const Message = require("./models/Message");
const Deal = require("./models/Deal");

async function verifyStats() {
  await mongoose.connect("mongodb://127.0.0.1:27017/tradeDB");
  
  const admin = await User.findOne({ role: "admin" });
  const importer = await User.findOne({ companyName: "Trade ltd" });
  const exporter = await User.findOne({ companyName: "Exporter 1" });

  const stats = async (user) => {
    const userId = user._id;
    const role = user.role;
    let activeRFQs = 0;
    let supplierQuotes = 0;
    let unreadMessages = 0;

    if (role === "admin") {
      activeRFQs = await Requirement.countDocuments({ status: "active" });
      supplierQuotes = await Quote.countDocuments();
      unreadMessages = await Message.countDocuments(); 
    } else if (role === "importer") {
      activeRFQs = await Requirement.countDocuments({ createdBy: userId, status: "active" });
      const myReqs = await Requirement.find({ createdBy: userId }).select("_id");
      const reqIds = myReqs.map(r => r._id);
      supplierQuotes = await Quote.countDocuments({ requirementId: { $in: reqIds } });
      const myDeals = await Deal.find({ requirementId: { $in: reqIds } }).select("_id");
      const myDealIds = myDeals.map(d => d._id);
      unreadMessages = await Message.countDocuments({ dealId: { $in: myDealIds }, sender: { $ne: userId } });
    } else {
      activeRFQs = await Requirement.countDocuments({ status: "active" });
      const myQuotes = await Quote.find({ supplierId: userId }).select("_id");
      supplierQuotes = myQuotes.length;
      const myDeals = await Deal.find({ quoteId: { $in: myQuotes.map(q => q._id) } }).select("_id");
      const myDealIds = myDeals.map(d => d._id);
      unreadMessages = await Message.countDocuments({ dealId: { $in: myDealIds }, sender: { $ne: userId } });
    }
    return { role, activeRFQs, supplierQuotes, unreadMessages };
  };

  console.log("Admin Stats:", await stats(admin));
  console.log("Importer Stats:", await stats(importer));
  console.log("Exporter Stats:", await stats(exporter));

  await mongoose.disconnect();
}
verifyStats();
