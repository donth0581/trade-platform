function SampleCard({ product, supplier, price, status }) {

  return (

    <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">

      <h2 className="text-lg font-semibold mb-2">
        {product}
      </h2>

      <p className="text-gray-600 text-sm mb-1">
        Supplier: {supplier}
      </p>

      <p className="text-gray-600 text-sm mb-1">
        Sample Price: ${price}
      </p>

      <p className="text-gray-600 text-sm mb-4">
        Status: {status}
      </p>

      <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        View Details
      </button>

    </div>

  );

}

export default SampleCard;