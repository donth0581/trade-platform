import DashboardLayout from "../../layouts/DashboardLayout";

function Profile() {

  return (

    <DashboardLayout>

      {/* Company Header */}

      <div className="bg-white rounded-xl shadow p-6 mb-6">

        <h1 className="text-3xl font-bold mb-2">
          ABC Spices Pvt Ltd
        </h1>

        <p className="text-gray-600 mb-2">
          Country: India
        </p>

        <p className="text-gray-600">
          Reliability Score: 92/100
        </p>

      </div>

      {/* Company Details */}

      <div className="grid grid-cols-2 gap-6">

        {/* Company Info */}

        <div className="bg-white p-6 rounded-xl shadow">

          <h2 className="text-xl font-semibold mb-4">
            Company Information
          </h2>

          <p className="mb-2">
            Industry: Spices Export
          </p>

          <p className="mb-2">
            Production Capacity: 500 Tons / Year
          </p>

          <p className="mb-2">
            Export Markets: USA, Germany, UAE
          </p>

          <p>
            Certifications: ISO, HACCP
          </p>

        </div>

        {/* Products */}

        <div className="bg-white p-6 rounded-xl shadow">

          <h2 className="text-xl font-semibold mb-4">
            Products
          </h2>

          <ul className="space-y-2">

            <li className="border p-2 rounded">
              Turmeric Powder
            </li>

            <li className="border p-2 rounded">
              Ginger Powder
            </li>

            <li className="border p-2 rounded">
              Red Chili Powder
            </li>

          </ul>

        </div>

      </div>

      {/* Contact Section */}

      <div className="bg-white p-6 rounded-xl shadow mt-6">

        <h2 className="text-xl font-semibold mb-4">
          Contact Supplier
        </h2>

        <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
          Send Message
        </button>

      </div>

    </DashboardLayout>

  );

}

export default Profile;