import { useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { PackageSearch, Globe, Hash, AlignLeft, Send, PlusCircle } from "lucide-react";

function PostRequirement() {
  const [form, setForm] = useState({
    product: "",
    quantity: "",
    country: "",
    description: ""
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post("/requirements", form);
      alert("Requirement Posted Successfully!");
      setForm({ product: "", quantity: "", country: "", description: "" });
    } catch (err) {
      alert("Failed to post requirement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <PlusCircle size={36} className="text-indigo-600" />
            Post a New Requirement
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Broadcast your sourcing needs to our global network of verified suppliers.
          </p>
        </div>
      </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <form onSubmit={submitForm} className="p-8 space-y-6">
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <PackageSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  name="product"
                  required
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 border-gray-300 rounded-md py-2.5 border outline-none transition"
                  placeholder="e.g. Organic Cotton T-Shirts"
                  value={form.product}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Required Quantity</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Hash className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    name="quantity"
                    required
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 border-gray-300 rounded-md py-2.5 border outline-none transition"
                    placeholder="e.g. 5000 pcs"
                    value={form.quantity}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination Country</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Globe className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    name="country"
                    required
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 border-gray-300 rounded-md py-2.5 border outline-none transition"
                    placeholder="e.g. United States"
                    value={form.country}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Description</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute top-3 left-0 pl-3 pointer-events-none">
                  <AlignLeft className="h-5 w-5 text-gray-400" />
                </div>
                <textarea
                  name="description"
                  rows={4}
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 border-gray-300 rounded-md py-2.5 border outline-none transition"
                  placeholder="Provide any specific materials, dimensions, certifications needed..."
                  value={form.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 justify-center py-2.5 px-6 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition"
              >
                <Send size={18} />
                {loading ? "Posting..." : "Post Requirement"}
              </button>
            </div>

          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default PostRequirement;