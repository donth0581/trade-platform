const mongoose = require("mongoose");
const User = require("./models/User");

async function diag() {
  await mongoose.connect("mongodb://127.0.0.1:27017/tradeDB");
  const users = await User.find({}, "email role companyName").lean();
  console.log("USERS:", JSON.stringify(users, null, 2));
  process.exit(0);
}
diag();
