import AIMatchCard from "../ai/AIMatchCard";

function RFQCard({ product, quantity, country, responses }) {

  return (

    <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">

      <h2 className="text-lg font-semibold mb-2">
        {product}
      </h2>

      <p className="text-gray-600 text-sm mb-1">
        Quantity: {quantity}
      </p>

      <p className="text-gray-600 text-sm mb-1">
        Destination: {country}
      </p>

      <p className="text-gray-600 text-sm mb-4">
        Supplier Responses: {responses}
      </p>

      <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mb-4">
        Submit Quote
      </button>

      {/* AI Supplier Suggestions */}

      <div className="border-t pt-4">

        <p className="font-semibold mb-3 text-sm text-gray-700">
          AI Recommended Suppliers
        </p>

        <div className="grid grid-cols-2 gap-3">

          <AIMatchCard
            supplier="ABC Spices"
            score="92"
            price="3.2"
            reliability="94"
          />

          <AIMatchCard
            supplier="India Spice Co"
            score="88"
            price="3.0"
            reliability="90"
          />

        </div>

      </div>

    </div>

  );

}

export default RFQCard;