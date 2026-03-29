import DashboardLayout from "../../layouts/DashboardLayout";
import SupplierCard from "../../components/suppliers/SupplierCard";

function Directory() {

  return (

    <DashboardLayout>

      <h1 className="text-3xl font-bold mb-6">
        Supplier Directory
      </h1>

      {/* Search + Filters */}

      <div className="bg-white p-4 rounded shadow mb-6 flex gap-4">

        <input
          type="text"
          placeholder="Search supplier or product..."
          className="border p-2 rounded w-full"
        />

        <select className="border p-2 rounded">

          <option>All Countries</option>
          <option>India</option>
          <option>China</option>
          <option>Vietnam</option>

        </select>

      </div>

      {/* Supplier Cards */}

      <div className="grid grid-cols-3 gap-6">

        <SupplierCard
          company="ABC Spices Pvt Ltd"
          country="India"
          products="Turmeric, Ginger"
          rating="4.5"
        />

        <SupplierCard
          company="Golden Mango Exports"
          country="India"
          products="Mango Pulp"
          rating="4.3"
        />

        <SupplierCard
          company="Vietnam Cashew Co"
          country="Vietnam"
          products="Cashew Nuts"
          rating="4.7"
        />

      </div>

    </DashboardLayout>

  );

}

export default Directory;