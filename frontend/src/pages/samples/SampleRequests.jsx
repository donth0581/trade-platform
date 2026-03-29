import DashboardLayout from "../../layouts/DashboardLayout";
import SampleCard from "../../components/samples/SampleCard";

function SampleRequests() {

  return (

    <DashboardLayout>

      <h1 className="text-3xl font-bold mb-6">
        Sample Requests
      </h1>

      <div className="grid grid-cols-3 gap-6">

        <SampleCard
          product="Turmeric Powder"
          supplier="ABC Spices Pvt Ltd"
          price="50"
          status="Pending Approval"
        />

        <SampleCard
          product="Mango Pulp"
          supplier="Golden Mango Exports"
          price="40"
          status="Shipped"
        />

        <SampleCard
          product="Cashew Nuts"
          supplier="Vietnam Cashew Co"
          price="60"
          status="Delivered"
        />

      </div>

    </DashboardLayout>

  );

}

export default SampleRequests;