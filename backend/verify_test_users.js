const mongoose = require("mongoose");
const User = require("./models/User");

const verifyTestUsers = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/tradeDB");

        const emails = ["export@export.com", "import@import.com"];
        
        const result = await User.updateMany(
            { email: { $in: emails } },
            { 
                $set: { 
                    isEmailVerified: true, 
                    verificationStatus: "verified" 
                } 
            }
        );

        console.log(`${result.modifiedCount} test users updated to verified.`);
        process.exit(0);
    } catch (error) {
        console.error("Error updating test users:", error);
        process.exit(1);
    }
};

verifyTestUsers();
