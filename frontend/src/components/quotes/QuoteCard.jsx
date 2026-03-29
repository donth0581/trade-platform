function QuoteCard({ supplier, price, delivery, moq }) {

  return (

    <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">

      <h2 className="text-lg font-semibold mb-2">
        {supplier}
      </h2>

      <p className="text-gray-600 text-sm mb-1">
        Price: ${price} / kg
      </p>

      <p className="text-gray-600 text-sm mb-1">
        MOQ: {moq}
      </p>

      <p className="text-gray-600 text-sm mb-4">
        Delivery: {delivery} days
      </p>

      <div className="flex gap-2">

        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Message
        </button>

        <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
          Accept
        </button>

      </div>

    </div>

  );

}

export default QuoteCard;