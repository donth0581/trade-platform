const mongoose = require('mongoose');

// Register models
const UserSchema = new mongoose.Schema({
  email: String,
  isEmailVerified: Boolean,
  otpVerification: {
    code: String,
    expiresAt: Date
  }
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function testFullReg() {
    await mongoose.connect("mongodb://127.0.0.1:27017/tradeDB");
    const email = `test_full_${Date.now()}@example.com`;
    console.log(`Testing full registration for: ${email}`);

    try {
        console.log('\n1. Sending Register Request...');
        const regRes = await fetch('http://localhost:5000/api/auth/register-request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                companyName: 'Full Test Corp',
                email: email,
                password: 'password123',
                country: 'USA',
                role: 'importer'
            })
        });
        const regData = await regRes.json();
        console.log('Reg Request:', regData);

        // Fetch OTP from DB
        const user = await User.findOne({ email });
        const otp = user.otpVerification.code;
        console.log(`\n2. Retrieved OTP from DB: ${otp}`);

        console.log('\n3. Verifying OTP...');
        const verifyRes = await fetch('http://localhost:5000/api/auth/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp })
        });
        const verifyData = await verifyRes.json();
        console.log('Verify Status:', verifyRes.status);
        console.log('Verify Response:', verifyData);

        console.log('\n4. Attempting Login...');
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: 'password123' })
        });
        const loginData = await loginRes.json();
        console.log('Login Status:', loginRes.status);
        console.log('Login Verification:', loginData.user.isEmailVerified ? 'Success (Verified)' : 'Failed (Still Unverified)');

    } catch (err) {
        console.error('Error during full test:', err);
    } finally {
        await mongoose.connection.close();
    }
}

testFullReg();
