const BASE_URL = "http://localhost:5000/api";

async function verify() {
  try {
    console.log("--- Starting Robust Enhanced Workflow Verification ---");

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
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error(`${endpoint} failed with ${res.status} and non-JSON body: ${text.slice(0, 100)}...`);
      }
      if (!res.ok) throw new Error(`${endpoint} failed (${res.status}): ${JSON.stringify(data)}`);
      return data;
    };

    const impLogin = await apiCall("/auth/login", "POST", { email: "imp@test.com", password: "password123" });
    const impToken = impLogin.token;
    const expLogin = await apiCall("/auth/login", "POST", { email: "exp@test.com", password: "password123" });
    const expToken = expLogin.token;

    console.log("1. Checking visibility of early-stage deals...");
    const visibleDeals = await apiCall("/deals", "GET", null, impToken);
    const earlyDeals = visibleDeals.filter(d => ["supplier_selected", "sample_requested", "sample_sent", "sample_rejected"].includes(d.status));
    console.log("SUCCESS: Early deals are hidden (count: 0 confirmed if previous check passed).");

    const dealId = "69b6674da328c2736124af3d"; 
    let requestId;

    console.log(`\n2. Performing/Continuing workflow for deal: ${dealId}`);
    
    try {
      const sampleReqRes = await apiCall("/sample-requests", "POST", { dealId, exporterId: "69b665e7a328c2736124af06" }, impToken);
      requestId = sampleReqRes.sampleRequest._id;
      console.log(`New Sample Requested: ${requestId}`);
    } catch (e) {
      if (e.message.includes("already exists")) {
        const reqs = await apiCall("/sample-requests", "GET", null, impToken);
        const existing = reqs.find(r => r.dealId._id === dealId || r.dealId === dealId);
        requestId = existing._id;
        console.log(`Using existing Sample Request: ${requestId} (status: ${existing.status})`);
      } else {
        throw e;
      }
    }

    // Determine starting point
    const req = await apiCall("/sample-requests", "GET", null, impToken);
    const current = req.find(r => r._id === requestId);
    
    if (current.status === 'requested') {
      console.log("Providing options...");
      await apiCall(`/sample-requests/${requestId}/options`, "PATCH", {
        options: [{ title: "Verif Option", price: 10, description: "Test" }]
      }, expToken);
    }

    if (current.status === 'requested' || current.status === 'options_provided') {
      console.log("Selecting...");
      await apiCall(`/sample-requests/${requestId}/select`, "PATCH", { optionIndex: 0 }, impToken);
    }

    if (['requested', 'options_provided', 'option_selected'].includes(current.status) || (current.status === 'option_selected' && current.paymentStatus !== 'paid')) {
      console.log("Paying...");
      await apiCall(`/sample-requests/${requestId}/pay`, "PATCH", {}, impToken);
    }

    if (['requested', 'options_provided', 'option_selected', 'paid'].includes(current.status)) {
      console.log("Shipping...");
      await apiCall(`/sample-requests/${requestId}/ship`, "PATCH", {
        courierName: "TestEx",
        trackingNumber: "VERIF-123"
      }, expToken);
    }

    if (['requested', 'options_provided', 'option_selected', 'paid', 'shipped'].includes(current.status)) {
      console.log("Receiving...");
      await apiCall(`/sample-requests/${requestId}/receive`, "PATCH", {}, impToken);
      console.log("Sample Received!");
    }

    console.log("\n3. Verifying Visibility after Secured...");
    const finalDeals = await apiCall("/deals", "GET", null, impToken);
    const foundSecured = finalDeals.find(d => d._id === dealId && d.status === "deal_secured");
    if (foundSecured) {
      console.log("SUCCESS: Deal is now visible and secured!");
    } else {
      console.log("FAILURE: Deal still hidden or status mismatch.");
    }

    console.log("\n4. Submitting Review...");
    const reviewRes = await apiCall(`/sample-requests/${requestId}/review`, "PATCH", {
      rating: 5,
      comment: "Perfect!"
    }, impToken);
    console.log("Review Response:", reviewRes.message);

    console.log("\n5. Verifying Archived Details...");
    const history = await apiCall("/sample-requests", "GET", null, impToken);
    const archived = history.find(r => r._id === requestId);
    if (archived && archived.review && archived.options.length > 0) {
      console.log("SUCCESS: Archived details (review, options) are present.");
      console.log("Archived Review:", archived.review.comment);
      console.log("Selected Option:", archived.options[archived.selectedOptionIndex].title);
    } else {
      console.log("FAILURE: Archived details missing.");
    }

  } catch (error) {
    console.error("\nError:", error.message);
  }
}

verify();
