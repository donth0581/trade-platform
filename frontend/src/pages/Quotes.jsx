import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";

function Quotes() {

  const [quotes, setQuotes] = useState([]);

  useEffect(() => {

    const fetchQuotes = async () => {

      try {

        const res = await API.get("/quotes");

        setQuotes(res.data);

      } catch (error) {

        console.log(error);

      }

    };

    fetchQuotes();

  }, []);

  const acceptSupplier = async (quote) => {

    try {

      await API.post("/deals", {
        requirementId: quote.requirementId._id,
        quoteId: quote._id
      });

      alert("Supplier selected. Deal created!");

    } catch (error) {

      console.log(error);

      alert("Failed to create deal");

    }

  };

  return (

    <DashboardLayout>

      <h1 className="text-3xl font-bold mb-6">
        Supplier Quotes
      </h1>

      <div className="grid gap-4">

        {quotes.map((quote) => (

          <div
            key={quote._id}
            className="bg-white p-4 shadow rounded"
          >

            <h2 className="font-semibold text-lg">
              {quote.requirementId?.product}
            </h2>

            <p>
              Quantity: {quote.requirementId?.quantity}
            </p>

            <p>
              Destination: {quote.requirementId?.country}
            </p>

            <p className="mt-2 font-medium">
              Price: {quote.price}
            </p>

            {quote.message && (
              <p className="text-gray-600 mt-2">
                {quote.message}
              </p>
            )}

            <button
              onClick={() => acceptSupplier(quote)}
              className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Accept Supplier
            </button>

          </div>

        ))}

      </div>

    </DashboardLayout>

  );

}

export default Quotes;