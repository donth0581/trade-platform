const BASE_URL = "http://localhost:5000/api";

async function verify() {
  try {
    console.log("--- Starting E2E Verification ---");

    const apiCall = async (endpoint, method = "GET", body = null, token = null) => {
      const options = {
        method,
        headers: { "Content-Type": "application/json" }
      };
      if (token) options.headers["Authorization"] = `Bearer ${token}`;
      if (body) options.body = JSON.stringify(body);
      
      const res = await fetch(`${BASE_URL}${endpoint}`, options);
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch (e) { throw new Error(`${endpoint} returned non-JSON: ${text}`); }
      if (!res.ok) throw new Error(`${endpoint} failed (${res.status}): ${JSON.stringify(data)}`);
      return data;
    };

    const impLogin = await apiCall("/auth/login", "POST", { email: "imp@test.com", password: "password123" });
    const impToken = impLogin.token;
    const impId = JSON.parse(Buffer.from(impToken.split(".")[1], "base64").toString()).id;
    console.log(`Importer: ${impId}`);

    const expLogin = await apiCall("/auth/login", "POST", { email: "exp@test.com", password: "password123" });
    const expToken = expLogin.token;
    const expId = JSON.parse(Buffer.from(expToken.split(".")[1], "base64").toString()).id;
    console.log(`Exporter: ${expId}`);

    const deals = await apiCall("/deals", "GET", null, impToken);
    const deal = deals.find(d => d.status === "supplier_selected" || d.status === "sample_requested");
    if (!deal) throw new Error("No suitable deal found");
    const dealId = deal._id;
    console.log(`Deal: ${dealId}`);

    // Check if sample request already exists
    const existingReqs = await apiCall("/sample-requests", "GET", null, impToken);
    let requestId;
    const existing = existingReqs.find(r => r.dealId._id === dealId);
    
    if (existing) {
      requestId = existing._id;
      console.log(`Using existing Sample Request: ${requestId}`);
    } else {
      const sampleReqRes = await apiCall("/sample-requests", "POST", { dealId, exporterId: expId }, impToken);
      requestId = sampleReqRes.sampleRequest._id;
      console.log(`Sample Requested: ${requestId}`);
    }

    console.log("Providing options...");
    await apiCall(`/sample-requests/${requestId}/options`, "PATCH", {
      options: [
        { title: "Standard", price: 50, description: "Standard grade" },
        { title: "Premium", price: 100, description: "Premium grade" }
      ]
    }, expToken);

    console.log("Selecting option...");
    await apiCall(`/sample-requests/${requestId}/select`, "PATCH", { optionIndex: 1 }, impToken);

    console.log("Paying...");
    await apiCall(`/sample-requests/${requestId}/pay`, "PATCH", {}, impToken);

    console.log("Shipping...");
    await apiCall(`/sample-requests/${requestId}/ship`, "PATCH", {
      courierName: "DHL",
      trackingNumber: "XYZ123"
    }, expToken);

    console.log("Receiving...");
    const finalReqData = await apiCall(`/sample-requests/${requestId}/receive`, "PATCH", {}, impToken);
    console.log("Final Sample Status:", finalReqData.request.status);

    const finalDeals = await apiCall("/deals", "GET", null, impToken);
    const finalDeal = finalDeals.find(d => d._id === dealId);
    console.log("Final Deal Status:", finalDeal.status);

    if (finalDeal.status === "deal_secured" && finalReqData.request.status === "received") {
      console.log("\nSUCCESS: E2E Workflow Verified!");
    } else {
      console.log("\nFAILURE: Status mismatch.");
    }

  } catch (error) {
    console.error("\nError:", error.message);
  }
}

verify();
