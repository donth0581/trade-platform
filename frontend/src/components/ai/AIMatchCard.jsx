function AIMatchCard({ supplier, score, price, reliability }) {

  return (

    <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">

      <h2 className="text-lg font-semibold mb-2">
        {supplier}
      </h2>

      <p className="text-green-600 font-medium mb-1">
        Match Score: {score}%
      </p>

      <p className="text-gray-600 text-sm mb-1">
        Estimated Price: ${price}/kg
      </p>

      <p className="text-gray-600 text-sm mb-4">
        Reliability Score: {reliability}
      </p>

      <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        View Supplier
      </button>

    </div>

  );

}

export default AIMatchCard;