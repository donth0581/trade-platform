import { useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";

function PostRequirement() {

  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [country, setCountry] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const res = await API.post("/requirements", {
        product,
        quantity,
        country,
        description
      });

      alert("Requirement posted successfully");

      setProduct("");
      setQuantity("");
      setCountry("");
      setDescription("");

    } catch (error) {

      console.log(error.response?.data || error.message);

      alert("Failed to post requirement");

    }

  };

  return (

    <DashboardLayout>

      <h1 className="text-3xl font-bold mb-6">
        Post Buyer Requirement
      </h1>

      <div className="bg-white p-6 rounded shadow max-w-xl">

        <form className="space-y-4" onSubmit={handleSubmit}>

          <div>
            <label className="block text-sm font-medium mb-1">
              Product
            </label>
            <input
              type="text"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="w-full border p-2 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Quantity
            </label>
            <input
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full border p-2 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Destination Country
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full border p-2 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Post Requirement
          </button>

        </form>

      </div>

    </DashboardLayout>

  );

}

export default PostRequirement;