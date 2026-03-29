import { TrendingUp } from "lucide-react";

function StatsCard({ title, value }) {

  return (

    <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition flex items-center justify-between">

      <div>

        <p className="text-sm text-gray-500">
          {title}
        </p>

        <h2 className="text-2xl font-bold">
          {value}
        </h2>

      </div>

      <div className="bg-blue-100 p-3 rounded-full">

        <TrendingUp className="text-blue-600" />

      </div>

    </div>

  );

}

export default StatsCard;