const mongoose = require("mongoose");
const Deal = require("./models/Deal");
const Requirement = require("./models/Requirement");
const Quote = require("./models/Quote");

async function diag() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/tradeDB");
    console.log("Connected to DB");

    const deals = await Deal.find();
    console.log(`\nFound ${deals.length} deals total:`);
    for (const d of deals) {
      const req = await Requirement.findById(d.requirementId);
      console.log(`- Deal ${d._id}: status=${d.status}, requirementId=${d.requirementId}, reqFound=${!!req}, reqStatus=${req?.status}`);
    }

    const requirements = await Requirement.find();
    console.log(`\nFound ${requirements.length} requirements total in DB:`);
    for (const r of requirements) {
      console.log(`- Req ${r._id}: product=${r.product}, status=${r.status}, createdBy=${r.createdBy}`);
    }

    const quotes = await Quote.find();
    console.log(`\nFound ${quotes.length} quotes total:`);
    for (const q of quotes) {
       console.log(`- Quote ${q._id}: status=${q.status}, requirementId=${q.requirementId}`);
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

diag();
