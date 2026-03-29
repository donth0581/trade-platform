const BASE_URL = "http://localhost:5000/api";

async function step1() {
  try {
    const impLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "imp@test.com", password: "password123" })
    }).then(r => r.json());
    const impToken = impLogin.token;

    const expLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "exp@test.com", password: "password123" })
    }).then(r => r.json());
    const expId = JSON.parse(Buffer.from(expLogin.token.split(".")[1], "base64").toString()).id;

    const deals = await fetch(`${BASE_URL}/deals`, {
      headers: { "Authorization": `Bearer ${impToken}` }
    }).then(r => r.json());
    const deal = deals.find(d => d.status === "supplier_selected");
    if (!deal) throw new Error("No supplier_selected deal found");

    console.log("Requesting sample for deal:", deal._id);
    const res = await fetch(`${BASE_URL}/sample-requests`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${impToken}`
      },
      body: JSON.stringify({ dealId: deal._id, exporterId: expId })
    });
    const data = await res.json();
    console.log("Response:", JSON.stringify(data));
  } catch (err) {
    console.error("Step 1 Failed:", err.message);
  }
}
step1();
