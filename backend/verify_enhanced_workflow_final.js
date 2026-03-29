const BASE_URL = "http://localhost:5000/api";

async function verify() {
  try {
    console.log("--- Starting Final Enhanced Workflow Verification ---");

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

    const impLogin = await apiCall("/auth/login", "POST", { email: "import@import.com", password: "password123" });
    const impToken = impLogin.token;
    const expLogin = await apiCall("/auth/login", "POST", { email: "export@export.com", password: "password123" });
    const expToken = expLogin.token;

    console.log("1. Finding a deal...");
    const reqs = await apiCall("/sample-requests", "GET", null, impToken);
    // Find the deal we want to test. We'll use one from 'diag_v5' if we can't find one in the list.
    // Wait, if GET /sample-requests shows it, we can use it.
    let dealId;
    if (reqs.length > 0) {
      dealId = reqs[0].dealId._id || reqs[0].dealId;
      console.log(`Using deal from existing request: ${dealId}`);
    } else {
       console.log("No sample requests found. Searching deals...");
       // Note: /deals might filter them out! I need to use the marketplace to find one or just trust the audit.
       dealId = "69b66dcabda1094b26edcd20"; // A known deal ID from diag
    }

    console.log("\n2. Checking visibility (should be HIDDEN during sample phase)...");
    const visibleDeals = await apiCall("/deals", "GET", null, impToken);
    const hidden = visibleDeals.find(d => d._id === dealId);
    if (!hidden) {
      console.log("SUCCESS: Deal is correctly hidden from the main list.");
    } else {
      console.error("FAILURE: Deal is visible even though it should be filtered!");
    }

    console.log("\n3. Testing Review Submission (assuming it was received)...");
    const received = reqs.find(r => r.status === 'received');
    if (received) {
      const reviewRes = await apiCall(`/sample-requests/${received._id}/review`, "PATCH", {
        rating: 5,
        comment: "Excellent cotton quality highly recommended."
      }, impToken);
      console.log("Review Response:", reviewRes.message);
      
      console.log("\n4. Verifying Detailed Archived View...");
      const finalReqs = await apiCall("/sample-requests", "GET", null, impToken);
      const archived = finalReqs.find(r => r._id === received._id);
      if (archived && archived.review && archived.options.length > 0) {
         console.log("SUCCESS: Archived sample contains options and review.");
         console.log("Review Detail:", archived.review.comment);
      } else {
         console.error("FAILURE: Missing details in archive.");
      }
    } else {
      console.log("SKIPPING Review Test: No received sample found.");
    }

  } catch (error) {
    console.error("\nError:", error.message);
  }
}

verify();
