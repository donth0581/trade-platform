import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";

function Requirements() {

  const [requirements, setRequirements] = useState([]);

  /*
  --------------------------------
  Fetch Requirements
  --------------------------------
  */

  useEffect(() => {

    const fetchRequirements = async () => {

      try {

        const res = await API.get("/requirements");

        setRequirements(res.data);

      } catch (error) {

        console.log("Error loading requirements:", error);

      }

    };

    fetchRequirements();

  }, []);

  /*
  --------------------------------
  Submit Quote
  --------------------------------
  */

  const submitQuote = async (requirementId) => {

    const price = prompt("Enter your price (example: 3.2 USD/kg)");
    const message = prompt("Message for buyer (optional)");

    if (!price) return;

    try {

      await API.post("/quotes", {
        requirementId,
        price,
        message
      });

      alert("Quote submitted successfully");

    } catch (error) {

      console.log("Quote error:", error);

      alert("Failed to submit quote");

    }

  };

  return (

    <DashboardLayout>

      <h1 className="text-3xl font-bold mb-6">
        Buyer Requirements
      </h1>

      <div className="grid gap-4">

        {requirements.length === 0 ? (

          <p>No requirements posted yet.</p>

        ) : (

          requirements.map((req) => (

            <div
              key={req._id}
              className="bg-white p-4 shadow rounded"
            >

              <h2 className="font-semibold text-lg">
                {req.product}
              </h2>

              <p>Quantity: {req.quantity}</p>

              <p>Country: {req.country}</p>

              {req.description && (
                <p className="text-gray-600 mt-2">
                  {req.description}
                </p>
              )}

              <button
                onClick={() => submitQuote(req._id)}
                className="mt-3 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Submit Quote
              </button>

            </div>

          ))

        )}

      </div>

    </DashboardLayout>

  );

}

export default Requirements;