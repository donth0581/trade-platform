function DealStatusTracker({ status }) {

  const steps = [
    "Deposit Placed",
    "Supplier Accepted",
    "Production Started",
    "Shipment In Transit",
    "Payment Released"
  ];

  const currentStep = steps.indexOf(status);

  return (

    <div className="flex items-center justify-between mt-4">

      {steps.map((step, index) => (

        <div key={step} className="flex-1 text-center">

          <div
            className={`w-6 h-6 mx-auto rounded-full ${
              index <= currentStep ? "bg-blue-600" : "bg-gray-300"
            }`}
          ></div>

          <p className="text-xs mt-2">{step}</p>

        </div>

      ))}

    </div>

  );

}

export default DealStatusTracker;