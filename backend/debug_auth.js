async function testAuth() {
    const email = `test_${Date.now()}@example.com`;
    console.log(`Testing with email: ${email}`);

    try {
        console.log('\n1. Testing Register Request...');
        const regRes = await fetch('http://localhost:5000/api/auth/register-request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                companyName: 'Test Corp',
                email: email,
                password: 'password123',
                country: 'USA',
                role: 'importer'
            })
        });
        const regData = await regRes.json();
        console.log('Register Request Status:', regRes.status);
        console.log('Register Request Response:', regData);
    } catch (err) {
        console.error('Register Request Failed:', err.message);
    }

    try {
        console.log('\n2. Testing Login for import@import.com...');
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'import@import.com',
                password: '123456'
            })
        });
        const loginData = await loginRes.json();
        console.log('Login Status:', loginRes.status);
        console.log('Login Response:', loginData);
    } catch (err) {
        console.error('Login Failed:', err.message);
    }
}

testAuth();
