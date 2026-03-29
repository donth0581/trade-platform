import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { Search, MapPin, Package, Calendar, Edit2, Trash2, X, Check, FileStack } from "lucide-react";

function ImporterRequirements() {
  const [requirements, setRequirements] = useState([]);
  const [editingReq, setEditingReq] = useState(null);
  const [editForm, setEditForm] = useState({ product: "", quantity: "", country: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("active");

  const fetchRequirements = async () => {
    try {
      const res = await API.get("/requirements/my-requirements");
      setRequirements(res.data);
    } catch (error) {
      console.log("Error loading requirements:", error);
    }
  };

  useEffect(() => {
    fetchRequirements();
  }, []);

  const activeRequirements = requirements.filter(r => r.status !== "deleted");
  const historyRequirements = requirements.filter(r => r.status === "deleted");

  const displayList = activeTab === "active" ? activeRequirements : historyRequirements;

  const openEditModal = (req) => {
    setEditingReq(req);
    setEditForm({
      product: req.product,
      quantity: req.quantity,
      country: req.country,
      description: req.description || ""
    });
  };

  const closeEditModal = () => {
    setEditingReq(null);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.put(`/requirements/${editingReq._id}`, editForm);
      alert("Requirement updated successfully!");
      fetchRequirements();
      closeEditModal();
    } catch (error) {
      alert("Failed to update requirement");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this requirement? It will be moved to History and hidden from the Marketplace.")) {
      try {
        await API.delete(`/requirements/${id}`);
        alert("Requirement moved to History");
        fetchRequirements();
        setActiveTab("history");
      } catch (error) {
        console.error("Delete requirement error:", error.response?.data || error.message);
        alert(`Failed to delete requirement: ${error.response?.data?.message || error.message}`);
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <FileStack size={36} className="text-indigo-600" />
            Requirement Dashboard
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Manage active posts and track your sourcing history.
          </p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200">
           <button 
            onClick={() => setActiveTab("active")}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
           >
             Active ({activeRequirements.length})
           </button>
           <button 
            onClick={() => setActiveTab("history")}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'history' ? 'bg-white text-gray-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
           >
             History ({historyRequirements.length})
           </button>
        </div>
      </div>
      
      <div className="grid gap-6">
        {displayList.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-dashed border-gray-300">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900">
              {activeTab === "active" ? "No active requirements" : "History is empty"}
            </h3>
            <p className="mt-1 text-gray-500">
              {activeTab === "active" ? "You haven't posted any sourcing requirements yet." : "Requirements you delete will appear here."}
            </p>
          </div>
        ) : (
          displayList.map((req) => (
            <div key={req._id} className={`bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col md:flex-row transition ${req.status === 'deleted' ? 'border-gray-200 opacity-80' : 'border-gray-100 hover:shadow-md'}`}>
              <div className={`w-full md:w-2 h-2 md:h-auto ${req.status === 'deleted' ? 'bg-gray-400' : 'bg-blue-500'}`}></div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="text-xl font-bold text-gray-900">{req.product}</h2>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                        req.status === 'deleted' 
                        ? 'bg-gray-100 text-gray-600 border-gray-200' 
                        : 'bg-green-100 text-green-800 border-green-200'
                      }`}>
                        {req.status === 'deleted' ? 'Archived' : 'Active'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4 mt-3">
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                      <Package size={16} className={`${req.status === 'deleted' ? 'text-gray-400' : 'text-blue-500'}`} />
                      <span className="font-medium text-gray-800">{req.quantity}</span> required
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                      <MapPin size={16} className="text-red-500" />
                      <span>Ship to: <span className="font-medium text-gray-800">{req.country}</span></span>
                    </div>
                  </div>

                  {req.description && (
                    <div className="text-gray-600 mb-4 bg-gray-50 p-4 rounded-lg text-sm border border-gray-100">
                      {req.description}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center justify-between mt-2 pt-4 border-t border-gray-50">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar size={14} />
                    <span>Posted on {new Date(req.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  {req.status !== 'deleted' && (
                    <div className="flex gap-2">
                        <button 
                        onClick={() => openEditModal(req)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Edit Requirement"
                        >
                        <Edit2 size={18} />
                        </button>
                        <button 
                        onClick={() => handleDelete(req._id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete Requirement"
                        >
                        <Trash2 size={18} />
                        </button>
                    </div>
                  )}
                  {req.status === 'deleted' && (
                    <span className="text-[10px] uppercase font-bold text-gray-400 italic">No longer visible in marketplace</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Modal */}
      {editingReq && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-xl font-bold text-gray-900">Edit Sourcing Requirement</h3>
              <button onClick={closeEditModal} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleUpdate} className="p-6 space-y-4 overflow-y-auto">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">Product Name</label>
                <input 
                  required
                  placeholder="e.g. Organic Cotton T-Shirts"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                  value={editForm.product}
                  onChange={(e) => setEditForm({...editForm, product: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">Quantity</label>
                  <input 
                    required
                    placeholder="e.g. 5000 units"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    value={editForm.quantity}
                    onChange={(e) => setEditForm({...editForm, quantity: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">Destination Country</label>
                  <input 
                    required
                    placeholder="e.g. USA"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    value={editForm.country}
                    onChange={(e) => setEditForm({...editForm, country: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">Requirement Details</label>
                <textarea 
                  rows={4}
                  placeholder="Describe your quality standards, material preferences, certifications required, etc."
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition resize-none"
                  value={editForm.description}
                  onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                ></textarea>
              </div>

              <div className="flex gap-4 pt-4 sticky bottom-0 bg-white">
                <button 
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 py-3 px-4 border border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl font-semibold shadow-sm transition flex items-center justify-center gap-2"
                >
                  {loading ? "Saving..." : <><Check size={18} /> Update Requirement</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ImporterRequirements;
