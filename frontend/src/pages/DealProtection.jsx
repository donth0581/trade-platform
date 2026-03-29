import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";

function DealProtection() {

  const [deals, setDeals] = useState([]);

  /*
  --------------------------------
  Fetch Deals
  --------------------------------
  */

  useEffect(() => {

    const fetchDeals = async () => {

      try {

        const res = await API.get("/deals");

        setDeals(res.data);

      } catch (error) {

        console.log("Error loading deals:", error);

      }

    };

    fetchDeals();

  }, []);

  return (

    <DashboardLayout>

      <h1 className="text-3xl font-bold mb-6">
        Active Deals
      </h1>

      <div className="grid gap-4">

        {deals.length === 0 ? (

          <p>No deals created yet.</p>

        ) : (

          deals.map((deal) => (

            <div
              key={deal._id}
              className="bg-white p-4 shadow rounded"
            >

              <h2 className="font-semibold text-lg">
                {deal.requirementId?.product}
              </h2>

              <p>
                Quantity: {deal.requirementId?.quantity}
              </p>

              <p>
                Destination: {deal.requirementId?.country}
              </p>

              <p className="mt-2 font-medium">
                Supplier Price: {deal.quoteId?.price}
              </p>

              <p className="mt-1 text-blue-600 font-medium">
                Status: {deal.status}
              </p>

            </div>

          ))

        )}

      </div>

    </DashboardLayout>

  );

}

export default DealProtection;