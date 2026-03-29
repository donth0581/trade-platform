import DealStatusTracker from "./DealStatusTracker";

function DealCard({ product, buyer, supplier, deposit, status }) {

  return (

    <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">

      <h2 className="text-lg font-semibold mb-2">
        {product}
      </h2>

      <p className="text-gray-600 text-sm mb-1">
        Buyer: {buyer}
      </p>

      <p className="text-gray-600 text-sm mb-1">
        Supplier: {supplier}
      </p>

      <p className="text-gray-600 text-sm mb-3">
        Deposit: ${deposit}
      </p>

      <p className="text-blue-600 text-sm mb-2">
        Status: {status}
      </p>

      <DealStatusTracker status={status} />

      <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        View Deal
      </button>

    </div>

  );

}

export default DealCard;