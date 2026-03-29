import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { Package, Truck, Clock, CheckCircle2, List, Plus, Trash2, Send, ChevronRight, PackageSearch } from "lucide-react";

function ExporterSampleRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);
  
  // Local state for options form
  const [newOptions, setNewOptions] = useState([{ title: "", price: 0, description: "" }]);
  const [shippingForm, setShippingForm] = useState({ courierName: "", trackingNumber: "" });

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await API.get("/sample-requests");
      setRequests(res.data);
    } catch (error) {
      console.log("Error loading exporter requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const addOptionField = () => {
    setNewOptions([...newOptions, { title: "", price: 0, description: "" }]);
  };

  const removeOptionField = (index) => {
    setNewOptions(newOptions.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, field, value) => {
    const updated = [...newOptions];
    updated[index][field] = value;
    setNewOptions(updated);
  };

  const submitOptions = async (requestId) => {
    try {
      await API.patch(`/sample-requests/${requestId}/options`, { options: newOptions });
      alert("Sample options sent to Importer!");
      setNewOptions([{ title: "", price: 0, description: "" }]);
      fetchRequests();
    } catch (error) {
      alert("Failed to submit options");
    }
  };

  const submitShipping = async (requestId) => {
    try {
      if (!shippingForm.courierName || !shippingForm.trackingNumber) {
        return alert("Please provide both Courier Name and Tracking Number");
      }
      await API.patch(`/sample-requests/${requestId}/ship`, shippingForm);
      alert("Shipment details recorded!");
      setShippingForm({ courierName: "", trackingNumber: "" });
      fetchRequests();
    } catch (error) {
      alert("Failed to record shipment");
    }
  };

  const activeRequests = requests.filter(r => !['received', 'rejected'].includes(r.status));
  const historyRequests = requests.filter(r => ['received', 'rejected'].includes(r.status));

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <PackageSearch size={36} className="text-indigo-600" />
            Sample Requests
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Manage incoming sample requests, provide varieties, and update shipping data.
          </p>
        </div>
      </div>
      
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="space-y-10">
          <section>
             <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-yellow-400 rounded-full"></div>
              <h2 className="text-xl font-bold text-gray-800">Pending Fulfillment</h2>
            </div>

            <div className="grid gap-6">
              {activeRequests.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
                  <Package className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p className="text-gray-500 italic">No incoming sample requests at the moment.</p>
                </div>
              ) : (
                activeRequests.map((req) => (
                  <div key={req._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">
                    <div className="w-full md:w-2 bg-indigo-500"></div>
                    <div className="p-6 flex-1">
                       <div className="flex flex-col md:flex-row justify-between gap-6">
                          <div className="flex-1">
                             <div className="flex items-center gap-2 mb-2">
                               <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Sample ID: {req._id.slice(-6)}</span>
                               <span className="text-[10px] font-bold text-gray-400 uppercase">Phase: {req.status.replace("_", " ")}</span>
                             </div>
                             <h3 className="text-xl font-bold text-gray-900 mb-4 tracking-tight">{req.dealId?.requirementId?.product}</h3>
                             
                             {/* STEP 1: Provide Options */}
                             {req.status === 'requested' && (
                               <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
                                 <p className="font-bold text-indigo-900 mb-4 flex items-center gap-2">
                                   <List size={18} /> Provide Sample Varieties & Quotes
                                 </p>
                                 <div className="space-y-4 mb-6">
                                   {newOptions.map((opt, i) => (
                                     <div key={i} className="flex flex-col sm:flex-row gap-3 items-end">
                                       <div className="flex-1">
                                          <label className="text-[10px] uppercase font-bold text-gray-400 mb-1 block">Title (e.g. Standard / Premium)</label>
                                          <input 
                                            type="text" 
                                            placeholder="Standard Grade"
                                            className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white"
                                            value={opt.title}
                                            onChange={(e) => handleOptionChange(i, 'title', e.target.value)}
                                          />
                                       </div>
                                       <div className="w-24">
                                          <label className="text-[10px] uppercase font-bold text-gray-400 mb-1 block">Price ($)</label>
                                          <input 
                                            type="number" 
                                            placeholder="20"
                                            className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white"
                                            value={opt.price}
                                            onChange={(e) => handleOptionChange(i, 'price', e.target.value)}
                                          />
                                       </div>
                                       {newOptions.length > 1 && (
                                         <button onClick={() => removeOptionField(i)} className="p-2 text-red-400 hover:text-red-600">
                                           <Trash2 size={18} />
                                         </button>
                                       )}
                                     </div>
                                   ))}
                                 </div>
                                 <div className="flex gap-3">
                                   <button 
                                     onClick={addOptionField}
                                     className="flex-1 bg-white border border-indigo-200 text-indigo-600 py-2 rounded-xl text-sm font-bold hover:bg-indigo-50 transition flex items-center justify-center gap-2"
                                   >
                                     <Plus size={16} /> Add Variety
                                   </button>
                                   <button 
                                     onClick={() => submitOptions(req._id)}
                                     className="flex-1 bg-indigo-600 text-white py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                                   >
                                     <Send size={16} /> Send to Importer
                                   </button>
                                 </div>
                               </div>
                             )}

                             {/* STEP 2: Wait for Selection */}
                             {req.status === 'options_provided' && (
                               <div className="bg-gray-50 text-gray-600 p-4 rounded-xl border border-gray-100 flex items-center gap-3 text-sm italic">
                                 <Clock size={16} /> Waiting for Importer to select their preferred variety...
                               </div>
                             )}

                             {/* STEP 3: Wait for Payment */}
                             {req.status === 'option_selected' && (
                               <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl border border-yellow-100 flex items-center gap-3 text-sm">
                                 <CheckCircle2 size={18} className="text-yellow-600" />
                                 <div>
                                   <p className="font-bold">Importer selected: {req.options[req.selectedOptionIndex]?.title}</p>
                                   <p className="text-xs">Waiting for sample payment of ${req.options[req.selectedOptionIndex]?.price}...</p>
                                 </div>
                               </div>
                             )}

                             {/* STEP 4: Provide Shipping */}
                             {req.status === 'paid' && (
                               <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                                 <p className="font-bold text-green-900 mb-4 flex items-center gap-2">
                                   <Truck size={18} /> Payment Received! Record Shipment
                                 </p>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                   <div>
                                     <label className="text-[10px] uppercase font-bold text-gray-400 mb-1 block">Courier Service</label>
                                     <input 
                                       type="text" 
                                       placeholder="DHL / FedEx"
                                       className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-green-400 outline-none"
                                       value={shippingForm.courierName}
                                       onChange={(e) => setShippingForm({...shippingForm, courierName: e.target.value})}
                                     />
                                   </div>
                                   <div>
                                     <label className="text-[10px] uppercase font-bold text-gray-400 mb-1 block">Tracking Number</label>
                                     <input 
                                       type="text" 
                                       placeholder="TRK-9921-X"
                                       className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-green-400 outline-none"
                                       value={shippingForm.trackingNumber}
                                       onChange={(e) => setShippingForm({...shippingForm, trackingNumber: e.target.value})}
                                     />
                                   </div>
                                 </div>
                                 <button 
                                   onClick={() => submitShipping(req._id)}
                                   className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-600/20"
                                 >
                                   Confirm Shipment
                                 </button>
                               </div>
                             )}

                             {/* Final Phase: Shipped */}
                             {req.status === 'shipped' && (
                               <div className="bg-orange-50 text-orange-800 p-4 rounded-xl border border-orange-100 flex items-center gap-3 text-sm">
                                 <Truck size={18} className="animate-bounce" />
                                 Sample is in transit. Importer is notified.
                               </div>
                             )}
                          </div>
                       </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section>
             <h2 className="text-xl font-bold text-gray-400 mb-4">Sample History</h2>
             <div className="grid gap-4">
              {historyRequests.length === 0 ? (
                <div className="bg-gray-50/50 p-8 text-center rounded-2xl border border-dashed border-gray-200">
                  <p className="text-sm text-gray-400 italic">Historical fulfillments will appear here once archived.</p>
                </div>
              ) : (
                historyRequests.map((req) => (
                  <div key={req._id} className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden">
                    <div 
                      className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-100/50 transition"
                      onClick={() => setExpandedRow(expandedRow === req._id ? null : req._id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-gray-400 border border-gray-100 shadow-sm">
                           <Package size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800">{req.dealId?.requirementId?.product}</h4>
                          <p className="text-xs text-gray-500">
                            {req.status === 'received' ? 'Completed' : 'Rejected'} on {new Date(req.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                          req.status === 'received' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {req.status}
                        </div>
                        <ChevronRight className={`text-gray-300 transition-transform ${expandedRow === req._id ? 'rotate-90' : ''}`} />
                      </div>
                    </div>

                    {expandedRow === req._id && (
                      <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-white/50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-2">Options Provided</h5>
                            <div className="space-y-2">
                              {req.options.map((opt, i) => (
                                <div key={i} className={`p-2 rounded-lg border text-sm ${req.selectedOptionIndex === i ? 'border-indigo-200 bg-indigo-50/50' : 'border-gray-100 bg-white'}`}>
                                  <div className="flex justify-between items-center">
                                    <span className="font-bold text-gray-700">{opt.title}</span>
                                    <span className="text-indigo-600 font-bold">${opt.price}</span>
                                  </div>
                                  {req.selectedOptionIndex === i && <span className="text-[8px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full uppercase mt-1 inline-block">Selected By Importer</span>}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-1">Shipping Details</h5>
                              <div className="text-sm bg-white p-3 rounded-lg border border-gray-100">
                                <p className="text-gray-500 text-xs">Courier: <span className="text-gray-900 font-semibold">{req.trackingInfo?.courierName || 'N/A'}</span></p>
                                <p className="text-gray-500 text-xs">Tracking: <span className="text-gray-900 font-semibold">{req.trackingInfo?.trackingNumber || 'N/A'}</span></p>
                              </div>
                            </div>
                            {req.review && (
                              <div>
                                <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-1">Importer Review</h5>
                                <div className="bg-yellow-50/50 p-3 rounded-lg border border-yellow-100">
                                  <div className="flex items-center gap-1 mb-1 text-yellow-500">
                                    {[...Array(5)].map((_, i) => (
                                      <CheckCircle2 key={i} size={10} fill={i < req.review.rating ? "currentColor" : "none"} />
                                    ))}
                                    <span className="text-[10px] font-bold ml-1">{req.review.rating}/5</span>
                                  </div>
                                  <p className="text-xs italic text-gray-600">"{req.review.comment}"</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ExporterSampleRequests;
