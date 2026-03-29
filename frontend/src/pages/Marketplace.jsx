import DashboardLayout from "../layouts/DashboardLayout";
import RFQCard from "../components/rfq/RFQCard";

function Marketplace() {

  return (

    <DashboardLayout>

      <h1 className="text-3xl font-bold mb-6">
        Buyer Requirements Marketplace
      </h1>

      {/* Search & Filters */}

      <div className="bg-white p-4 rounded shadow mb-6 flex gap-4">

        <input
          type="text"
          placeholder="Search product..."
          className="border p-2 rounded w-full"
        />

        <select className="border p-2 rounded">

          <option>All Countries</option>
          <option>Germany</option>
          <option>USA</option>
          <option>UAE</option>

        </select>

      </div>

      {/* RFQ Feed */}

      <div className="grid grid-cols-3 gap-6">

        <RFQCard
          product="Turmeric Powder"
          quantity="5 Tons"
          country="Germany"
          responses="4"
        />

        <RFQCard
          product="Mango Pulp"
          quantity="10 Tons"
          country="UAE"
          responses="2"
        />

        <RFQCard
          product="Cashew Nuts"
          quantity="3 Tons"
          country="Canada"
          responses="5"
        />

      </div>

    </DashboardLayout>

  );

}

export default Marketplace;