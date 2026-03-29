import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import ChatModal from "../../components/dashboard/ChatModal";
import { Handshake, MessageSquare, CheckCircle2, XCircle, Clock, ChevronRight, Package, Truck, ShieldCheck, FileText, CreditCard, Activity, AlertCircle } from "lucide-react";

function ImporterDeals() {
  const [deals, setDeals] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);
  const [reviewForm, setReviewForm] = useState({ dealId: null, rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchDeals = async () => {
    try {
      setLoading(true);
      const res = await API.get("/deals");
      setDeals(res.data);
    } catch (error) {
      console.log("Error loading deals:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await API.patch(`/deals/${id}/status`, { status: newStatus });
      alert("Deal updated!");
      fetchDeals();
    } catch (error) {
      alert("Failed to update deal");
    }
  };

  const requestSample = async (deal) => {
    try {
      await API.post("/sample-requests", { 
        dealId: deal._id, 
        exporterId: deal.quoteId.supplierId 
      });
      alert("Sample request initiated! Head to 'Sample Requests' to manage variants and tracking.");
      fetchDeals();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to initiate sample request");
    }
  };

  const acceptInvoiceAndPay = async (id) => {
    try {
      await API.patch(`/deals/${id}/pay`);
      alert("Amount paid successfully. Funds are held in Escrow.");
      fetchDeals();
    } catch (error) {
      alert("Failed to pay invoice");
    }
  };

  const confirmReceipt = async (id) => {
    if(!window.confirm("Are you sure you have received and verified the shipment? Payment will be released to the Exporter.")) return;
    try {
      await API.patch(`/deals/${id}/receive`);
      alert("Shipment Confirmed! Payment released.");
      setReviewForm({ ...reviewForm, dealId: id });
      fetchDeals();
    } catch (error) {
      alert("Failed to confirm receipt");
    }
  };

  const submitReview = async () => {
    try {
      setSubmittingReview(true);
      await API.patch(`/deals/${reviewForm.dealId}/review`, {
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        role: "importer"
      });
      alert("Review submitted successfully!");
      setReviewForm({ dealId: null, rating: 5, comment: "" });
      fetchDeals();
    } catch (error) {
      alert("Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const ongoingDeals = deals.filter(d => 
    !["supplier_selected", "sample_requested", "sample_sent", "sample_rejected", "deal_closed", "dispute_raised"].includes(d.status)
  );
  const historyDeals = deals.filter(d => ["deal_closed", "dispute_raised", "sample_rejected"].includes(d.status));

  const getStatusStep = (status) => {
    const steps = {
      "deal_secured": 1,
      "invoice_provided": 2,
      "payment_pending": 2, // Merged visually conceptually for progress bar
      "payment_on_hold": 3,
      "shipped": 4,
      "delivered": 5,
      "payment_released": 6,
      "deal_closed": 6, // max 6 stages visually for final fulfillment
      "dispute_raised": 6
    };
    return steps[status] || 1;
  };

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <ShieldCheck size={36} className="text-indigo-600" />
            Trade Deals & Shipments
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Manage your active trade negotiations and track shipments in real-time.
          </p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium text-sm border border-indigo-100 flex items-center gap-2 shadow-sm">
          <Handshake size={16} />
          {ongoingDeals.length} Active Deals
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Ongoing Deals Section */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-indigo-500 rounded-full"></div>
              <h2 className="text-xl font-bold text-gray-800">Ongoing Negotiations & Shipments</h2>
            </div>
            
            <div className="grid gap-6">
              {ongoingDeals.length === 0 ? (
                <div className="space-y-6">
                  <div className="bg-indigo-50 p-12 text-center rounded-2xl border border-dashed border-indigo-200">
                    <Handshake className="mx-auto h-12 w-12 text-indigo-300 mb-4" />
                    <p className="text-indigo-900 font-bold text-lg">No secured deals yet.</p>
                    <p className="text-indigo-600/70 text-sm max-w-md mx-auto mt-2">
                       Deals only appear here once the sample phase is complete. 
                       Check your active sample requests to track current negotiations.
                    </p>
                    <a 
                      href="/importer/sample-requests"
                      className="inline-flex items-center gap-2 mt-6 bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition"
                    >
                      Go to Sample Management <ChevronRight size={16} />
                    </a>
                  </div>
                </div>
              ) : (
                ongoingDeals.map((deal) => (
                  <div key={deal._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition card-shine">
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded">DEAL ID: {deal._id.slice(-6)}</span>
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                              <ShieldCheck size={14} className="text-green-500" />
                              Secure Trade Verified
                            </span>
                            {deal.requirementId?.status === "deleted" && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-red-500 bg-red-50 px-2 py-0.5 rounded border border-red-100">Original Post Deleted</span>
                            )}
                          </div>
                          
                          <h2 className="text-2xl font-bold text-gray-900 mb-1">{deal.requirementId?.product || "Product Information Missing"}</h2>
                          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6 font-medium">
                             <div className="flex items-center gap-1">
                               <Package size={14} className="text-indigo-400" />
                               <span>Qty: {deal.requirementId?.quantity || "N/A"}</span>
                             </div>
                             <div className="flex items-center gap-1 text-gray-900 font-bold">
                               <span>Price: {deal.quoteId?.price || "N/A"}</span>
                             </div>
                          </div>

                          {/* Redesigned Vertical Modern Timeline Component */}
                          <div className="mb-8">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Milestone Progress</h3>
                            
                            <div className="relative pl-4 space-y-6">
                              {/* Timeline Base Line */}
                              <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-gray-100"></div>
                              <div 
                                className="absolute left-6 top-2 w-0.5 bg-indigo-500 transition-all duration-700"
                                style={{ height: `${(getStatusStep(deal.status) - 1) * 20}%` }}
                              ></div>
                              
                              {[
                                { step: 1, label: "Deal Secured", icon: Handshake },
                                { step: 2, label: "Invoice Uploaded", icon: FileText },
                                { step: 3, label: "Escrow Paid", icon: CreditCard },
                                { step: 4, label: "Shipment Dispatched", icon: Truck },
                                { step: 5, label: "Delivery Arrived", icon: Package },
                                { step: 6, label: "Trade Closed", icon: ShieldCheck }
                              ].map((item, idx) => {
                                const isCompleted = getStatusStep(deal.status) > item.step;
                                const isCurrent = getStatusStep(deal.status) === item.step;
                                const isPending = getStatusStep(deal.status) < item.step;
                                
                                const Icon = item.icon;
                                
                                return (
                                  <div key={item.step} className="relative flex items-center gap-4 z-10">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${
                                      isCompleted 
                                        ? "bg-indigo-600 border-indigo-600 text-white" 
                                        : isCurrent 
                                          ? "bg-white border-indigo-500 text-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.3)]" 
                                          : "bg-white border-gray-200 text-gray-300"
                                    }`}>
                                      {isCompleted ? <CheckCircle2 size={12} /> : <div className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-indigo-500 animate-pulse' : 'bg-transparent'}`}></div>}
                                    </div>
                                    <div className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 border ${
                                      isCurrent 
                                        ? "bg-indigo-50 border-indigo-100 flex-1" 
                                        : "bg-transparent border-transparent"
                                    }`}>
                                      <Icon size={16} className={`${
                                        isCompleted ? "text-indigo-400" : isCurrent ? "text-indigo-600" : "text-gray-300"
                                      }`} />
                                      <div>
                                        <p className={`text-sm font-bold ${
                                          isCompleted ? "text-gray-600" : isCurrent ? "text-indigo-900" : "text-gray-400"
                                        }`}>{item.label}</p>
                                        {isCurrent && (
                                           <p className="text-[10px] text-indigo-500 uppercase tracking-widest font-semibold mt-0.5">Current Phase</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Action Items & Context Details */}
                          {deal.status === "deal_secured" && (
                            <div className="bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-100 flex items-center gap-3 text-sm">
                               <Clock size={18} className="animate-pulse" />
                               Waiting for exporter to provide the full estimate invoice and verify totals...
                            </div>
                          )}

                          {deal.status === "invoice_provided" && (
                            <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                               <p className="font-bold text-indigo-900 mb-4 flex items-center gap-2">
                                 <FileText size={18} /> Invoice Received! Review & Pay
                               </p>
                               <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm mb-4 border border-indigo-50">
                                 <div>
                                   <p className="text-[10px] uppercase font-bold text-gray-400">Total Escrow Amount Required</p>
                                   <p className="text-2xl font-black text-indigo-700">${deal.totalAmount}</p>
                                 </div>
                                 <div className="text-right">
                                   <p className="text-[10px] uppercase font-bold text-gray-400">Document Source</p>
                                   <a href={deal.invoiceLink} target="_blank" rel="noreferrer" className="text-sm font-bold text-blue-600 hover:underline">View Invoice</a>
                                 </div>
                               </div>
                               <button 
                                 onClick={() => acceptInvoiceAndPay(deal._id)}
                                 className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-indigo-700 transition"
                               >
                                 <CreditCard size={18} />
                                 Pay to Escrow Platform
                               </button>
                            </div>
                          )}

                          {deal.status === "payment_on_hold" && (
                            <div className="bg-green-50 text-green-800 p-4 rounded-xl border border-green-100 flex items-center gap-3 text-sm">
                               <ShieldCheck size={18} className="text-green-600" />
                               Funds secured in Platform Escrow. Waiting for Exporter to begin shipping and post updates...
                            </div>
                          )}

                          {(deal.status === "shipped" || deal.status === "delivered" || deal.status === "payment_released") && (
                            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                               <p className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                                 <Activity size={18} /> Live Tracking Updates
                               </p>
                               <div className="space-y-4">
                                 {deal.trackingUpdates && deal.trackingUpdates.length > 0 ? (
                                   deal.trackingUpdates.map((update, idx) => (
                                     <div key={idx} className="flex gap-4 relative">
                                       <div className="flex flex-col items-center">
                                         <div className="w-3 h-3 bg-indigo-500 rounded-full z-10"></div>
                                         {idx !== deal.trackingUpdates.length - 1 && <div className="w-0.5 h-full bg-gray-200 absolute top-3"></div>}
                                       </div>
                                       <div>
                                         <p className="text-sm font-bold text-gray-800">{update.message}</p>
                                         <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                           <span>{update.location}</span>
                                           <span>•</span>
                                           <span>{new Date(update.date).toLocaleString()}</span>
                                         </div>
                                       </div>
                                     </div>
                                   ))
                                 ) : (
                                   <p className="text-sm text-gray-400 italic">No tracking updates posted yet.</p>
                                 )}
                               </div>
                               
                               {(deal.status === "shipped" || deal.status === "delivered") && (
                                 <button 
                                   onClick={() => confirmReceipt(deal._id)}
                                   className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-xl text-sm font-bold transition shadow-sm flex items-center justify-center gap-2"
                                 >
                                   <CheckCircle2 size={18} />
                                   Verify Delivery & Release Funds
                                 </button>
                               )}

                               {deal.status === "payment_released" && (
                                  <div className="mt-6 bg-green-100 text-green-800 p-3 rounded-lg text-center text-xs font-bold border border-green-200">
                                    FUNDS RELEASED. WAITING FOR EXPORTER TO CLOSE DEAL.
                                  </div>
                               )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-3 min-w-[200px]">
                          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex flex-col items-center text-center">
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Current Milestone</p>
                            <span className="text-xs font-bold text-indigo-700 uppercase tracking-tight capitalize">{deal.status.replace("_", " ")}</span>
                          </div>

                          {deal.status === "payment_released" && (
                             <div className="bg-yellow-50 rounded-xl p-3 border border-yellow-100 flex flex-col items-center text-center">
                               <p className="text-[10px] font-bold text-yellow-600 uppercase mb-1">Status</p>
                               <span className="text-xs font-bold text-yellow-700 uppercase tracking-tight">Escrow Processing Release</span>
                             </div>
                          )}

                          <button 
                            onClick={() => setActiveChatId(deal._id)}
                            className="relative w-full bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-100 px-4 py-3 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2"
                          >
                            <MessageSquare size={18} />
                            Contract Messages
                            {deal.lastMessage && deal.lastMessage.sender !== JSON.parse(atob(localStorage.getItem("token").split(".")[1])).id && (
                              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white"></span>
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Trade History Section */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-gray-300 rounded-full"></div>
              <h2 className="text-xl font-bold text-gray-600">Verified Trade History</h2>
            </div>
            
            <div className="grid gap-4">
              {historyDeals.length === 0 ? (
                <p className="text-center py-10 text-gray-400 italic">No historical records available.</p>
              ) : (
                historyDeals.map((deal) => (
                  <div key={deal._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div 
                      className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition"
                      onClick={() => setExpandedRow(expandedRow === deal._id ? null : deal._id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${deal.status === 'deal_closed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {deal.status === 'deal_closed' ? <ShieldCheck size={24} /> : <XCircle size={24} />}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">{deal.requirementId?.product}</h3>
                          <p className="text-xs text-gray-500">Trace ID: {deal._id.slice(-6)} • Closed on {new Date(deal.updatedAt || deal.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          deal.status === 'deal_closed' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {deal.status.replace("_", " ")}
                        </div>
                        <ChevronRight className={`text-gray-300 transition-transform ${expandedRow === deal._id ? 'rotate-90' : ''}`} />
                      </div>
                    </div>

                    {expandedRow === deal._id && (
                      <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div>
                             <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1">Fulfillment Recap</h5>
                             <div className="bg-white p-4 rounded-xl border border-gray-100 text-sm space-y-2 shadow-sm">
                               <div className="flex justify-between">
                                 <span className="text-gray-500">Escrow Total Paid</span>
                                 <span className="font-bold text-green-600">${deal.totalAmount || "N/A"}</span>
                               </div>
                               <div className="flex justify-between">
                                 <span className="text-gray-500">Invoice Reference</span>
                                 <a href={deal.invoiceLink} target="_blank" className="text-indigo-600 hover:underline text-xs">View Document</a>
                               </div>
                             </div>
                           </div>
                           
                           <div>
                             <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1">Your Post-Deal Review</h5>
                             {deal.importerReview && deal.importerReview.rating ? (
                               <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                                 <div className="flex items-center gap-1 mb-2 text-yellow-500">
                                   {[...Array(5)].map((_, i) => (
                                     <ShieldCheck key={i} size={12} fill={i < deal.importerReview.rating ? "currentColor" : "none"} />
                                   ))}
                                   <span className="text-xs font-bold ml-2 text-yellow-700">{deal.importerReview.rating} / 5</span>
                                 </div>
                                 <p className="text-sm italic text-gray-700">"{deal.importerReview.comment}"</p>
                               </div>
                             ) : (
                               <div className="bg-white p-6 rounded-xl border border-gray-100 text-center shadow-sm">
                                 <p className="text-sm text-gray-500 mb-3">You haven't left a review for this transaction yet.</p>
                                 <button 
                                   onClick={() => setReviewForm({ ...reviewForm, dealId: deal._id })}
                                   className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg text-xs font-bold transition border border-indigo-100"
                                 >
                                   Leave Optional Review
                                 </button>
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
      
      {activeChatId && (
        <ChatModal dealId={activeChatId} onClose={() => setActiveChatId(null)} />
      )}

      {/* Optional Review Modal for Importer */}
      {reviewForm.dealId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">Post-Deal Review</h3>
            <p className="text-gray-500 text-sm text-center mb-8">Optionally leave a review for the exporter to reflect on this transaction.</p>
            
            <div className="flex justify-center gap-2 mb-8">
              {[1, 2, 3, 4, 5].map((star) => (
                <button 
                  key={star}
                  onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                  className={`p-2 transition-transform hover:scale-125 ${reviewForm.rating >= star ? 'text-yellow-400' : 'text-gray-200'}`}
                >
                  <ShieldCheck size={32} fill={reviewForm.rating >= star ? "currentColor" : "none"} />
                </button>
              ))}
            </div>

            <div className="mb-8">
              <label className="text-[10px] uppercase font-bold text-gray-400 mb-2 block ml-1">Comments</label>
              <textarea 
                className="w-full p-4 border border-gray-100 bg-gray-50 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-400 outline-none h-32 resize-none shadow-inner"
                placeholder="How was the overall fulfillment process and product quality?"
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              ></textarea>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setReviewForm({ dealId: null, rating: 5, comment: "" })}
                className="flex-1 py-3 text-gray-400 font-bold hover:text-gray-600"
              >
                Skip
              </button>
              <button 
                onClick={submitReview}
                disabled={submittingReview}
                className="flex-[2] bg-indigo-600 text-white py-3 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition"
              >
                {submittingReview ? "Sending..." : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ImporterDeals;
