import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { Truck, ShieldCheck, XCircle, Clock, ChevronRight, Package, Box, CreditCard, CheckCircle2, List, PackageSearch } from "lucide-react";

function ImporterSampleRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);
  const [reviewForm, setReviewForm] = useState({ requestId: null, rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await API.get("/sample-requests");
      setRequests(res.data);
    } catch (error) {
      console.log("Error loading sample requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleSelectOption = async (requestId, optionIndex) => {
    try {
      await API.patch(`/sample-requests/${requestId}/select`, { optionIndex });
      alert("Option selected successfully!");
      fetchRequests();
    } catch (error) {
      alert("Failed to select option");
    }
  };

  const handlePay = async (requestId) => {
    try {
      await API.patch(`/sample-requests/${requestId}/pay`);
      alert("Payment successful! Exporter will be notified.");
      fetchRequests();
    } catch (error) {
      alert("Payment failed");
    }
  };

  const handleApproveSample = async (requestId) => {
    if (!window.confirm("Are you sure you want to approve this sample and secure the deal?")) return;
    try {
      await API.patch(`/sample-requests/${requestId}/receive`);
      alert("Sample approved! Deal secured.");
      setReviewForm({ ...reviewForm, requestId }); // Open review form after approval
      fetchRequests();
    } catch (error) {
      alert("Failed to approve sample");
    }
  };

  const handleRejectSample = async (requestId) => {
    if (!window.confirm("Are you sure you want to reject this sample? This will terminate the deal.")) return;
    try {
      await API.patch(`/sample-requests/${requestId}/reject`);
      alert("Sample rejected. Deal terminated.");
      // Optional: Ask for review on rejection too? For now, just term.
      fetchRequests();
    } catch (error) {
      alert("Failed to reject sample");
    }
  };

  const submitReview = async () => {
    if (!reviewForm.comment) return alert("Please add a comment");
    try {
      setSubmittingReview(true);
      await API.patch(`/sample-requests/${reviewForm.requestId}/review`, {
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      alert("Review submitted! Thank you.");
      setReviewForm({ requestId: null, rating: 5, comment: "" });
      fetchRequests();
    } catch (error) {
      alert("Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'requested': return 'bg-blue-400';
      case 'options_provided': return 'bg-purple-400';
      case 'option_selected': return 'bg-yellow-400';
      case 'paid': return 'bg-indigo-400';
      case 'shipped': return 'bg-orange-400';
      case 'received': return 'bg-green-400';
      default: return 'bg-gray-400';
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
            Sample Management Hub
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Coordinate sample selections, payments, and tracking logic in real-time.
          </p>
        </div>
      </div>
      
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Active Requests */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-indigo-500 rounded-full"></div>
              <h2 className="text-xl font-bold text-gray-800">Active Lab Samples</h2>
            </div>
            
            <div className="grid gap-6">
              {activeRequests.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
                  <Box className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p className="text-gray-500 italic">No active sample requests found.</p>
                </div>
              ) : (
                activeRequests.map((req) => (
                  <div key={req._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition flex flex-col md:flex-row">
                    <div className={`w-full md:w-2 ${getStatusColor(req.status)}`}></div>
                    <div className="p-6 flex-1">
                      <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex-1">
                           <div className="flex items-center gap-2 mb-2">
                             <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Status: {req.status.replace("_", " ")}</span>
                             {req.paymentStatus === 'paid' && (
                               <span className="bg-green-50 text-green-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase flex items-center gap-1">
                                 <CheckCircle2 size={10} /> Paid
                               </span>
                             )}
                           </div>
                           <h3 className="text-xl font-bold text-gray-900 mb-1">{req.dealId?.requirementId?.product}</h3>
                           <p className="text-sm text-gray-500 mb-4">Supplier: <span className="font-semibold text-gray-700">{req.dealId?.quoteId?.supplierId?.companyName || "Quality Supplier"}</span></p>

                           {/* Timeline Indicator removed per user request */}
                           {/* Contextual UI based on status */}
                           {req.status === 'requested' && (
                             <div className="bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-100 flex items-center gap-3 text-sm">
                               <Clock size={18} className="animate-pulse" />
                               Waiting for exporter to provide sample options and varieties...
                             </div>
                           )}

                           {req.status === 'options_provided' && (
                             <div className="space-y-4">
                               <p className="font-bold text-sm text-gray-700 flex items-center gap-2">
                                 <List size={16} className="text-indigo-600" />
                                 Select a sample option to proceed:
                               </p>
                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                 {req.options.map((opt, i) => (
                                   <button 
                                     key={i}
                                     onClick={() => handleSelectOption(req._id, i)}
                                     className="text-left p-3 border border-gray-100 rounded-xl hover:border-indigo-600 hover:bg-indigo-50 transition group"
                                   >
                                     <p className="font-bold text-sm group-hover:text-indigo-700">{opt.title}</p>
                                     <p className="text-xs text-gray-500 mb-2 truncate">{opt.description}</p>
                                     <p className="text-xs font-black text-indigo-600">${opt.price}</p>
                                   </button>
                                 ))}
                               </div>
                             </div>
                           )}

                           {req.status === 'option_selected' && (
                             <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                               <div className="flex justify-between items-center mb-3">
                                 <div>
                                   <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Option Selected</p>
                                   <p className="font-bold text-gray-900">{req.options[req.selectedOptionIndex]?.title}</p>
                                 </div>
                                 <p className="text-xl font-black text-indigo-600">${req.options[req.selectedOptionIndex]?.price}</p>
                               </div>
                               <button 
                                 onClick={() => handlePay(req._id)}
                                 className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition transform active:scale-95"
                               >
                                 <CreditCard size={18} />
                                 Pay & Request Shipping
                               </button>
                             </div>
                           )}

                           {req.status === 'paid' && (
                             <div className="bg-green-50 text-green-800 p-4 rounded-xl border border-green-100 flex items-center gap-3 text-sm">
                               <Truck size={18} className="animate-bounce" />
                               Payment verified! Waiting for exporter to ship and provide tracking...
                             </div>
                           )}

                           {req.status === 'shipped' && (
                             <div className="space-y-4">
                               <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                                 <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-1">Package in Transit</p>
                                 <div className="flex justify-between">
                                   <div>
                                     <p className="text-xs text-gray-500">Courier</p>
                                     <p className="font-bold text-gray-900">{req.trackingInfo?.courierName}</p>
                                   </div>
                                   <div className="text-right">
                                     <p className="text-xs text-gray-500">Tracking #</p>
                                     <p className="font-bold text-gray-900 text-sm">{req.trackingInfo?.trackingNumber}</p>
                                   </div>
                                 </div>
                               </div>
                               <div className="flex gap-2">
                                 <button 
                                   onClick={() => handleApproveSample(req._id)}
                                   className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition"
                                 >
                                   <ShieldCheck size={18} />
                                   Approve Sample
                                 </button>
                                 <button 
                                   onClick={() => handleRejectSample(req._id)}
                                   className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition"
                                 >
                                   <XCircle size={18} />
                                   Reject
                                 </button>
                               </div>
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

          {/* History Section */}
          <section>
             <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-gray-300 rounded-full"></div>
              <h2 className="text-xl font-bold text-gray-600">Archived Samples</h2>
            </div>
            
            <div className="grid gap-4">
              {historyRequests.length === 0 ? (
                <p className="text-center py-10 text-gray-400 italic">No archived requests.</p>
              ) : (
                historyRequests.map((req) => (
                  <div key={req._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                    <div 
                      className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition"
                      onClick={() => setExpandedRow(expandedRow === req._id ? null : req._id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-gray-100">
                           <Package size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800">{req.dealId?.requirementId?.product}</h4>
                          <p className="text-xs text-gray-500">Completed on {new Date(req.updatedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {req.review && (
                          <div className="flex items-center gap-1 text-yellow-500">
                            {[...Array(5)].map((_, i) => (
                              <ShieldCheck key={i} size={10} fill={i < req.review.rating ? "currentColor" : "none"} />
                            ))}
                          </div>
                        )}
                        <ChevronRight className={`text-gray-300 transition-transform ${expandedRow === req._id ? 'rotate-90' : ''}`} />
                      </div>
                    </div>

                    {expandedRow === req._id && (
                      <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/30">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                            <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-3 ml-1">Selection History</h5>
                            <div className="space-y-2">
                              {req.options.map((opt, i) => (
                                <div key={i} className={`p-3 rounded-xl border text-sm ${req.selectedOptionIndex === i ? 'border-indigo-200 bg-indigo-50 shadow-sm' : 'border-gray-100 bg-white opacity-60'}`}>
                                  <div className="flex justify-between items-center">
                                    <span className="font-bold text-gray-700">{opt.title}</span>
                                    <span className="text-indigo-600 font-bold">${opt.price}</span>
                                  </div>
                                  <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{opt.description}</p>
                                  {req.selectedOptionIndex === i && <span className="text-[8px] bg-indigo-600 text-white px-2 py-0.5 rounded-full uppercase mt-2 inline-block font-bold">Your Selection</span>}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-6">
                            <div>
                              <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1">Fulfillment Details</h5>
                              <div className="text-sm bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                                <div className="flex justify-between mb-2">
                                  <span className="text-gray-400 text-xs">Courier</span>
                                  <span className="text-gray-900 font-semibold">{req.trackingInfo?.courierName || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-400 text-xs">Tracking</span>
                                  <span className="text-gray-900 font-mono text-[10px]">{req.trackingInfo?.trackingNumber || 'N/A'}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-2 ml-1">Your Review</h5>
                              {req.review && req.review.rating ? (
                                <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                                  <div className="flex items-center gap-1 mb-2 text-yellow-500">
                                    {[...Array(5)].map((_, i) => (
                                      <ShieldCheck key={i} size={12} fill={i < req.review.rating ? "currentColor" : "none"} />
                                    ))}
                                    <span className="text-xs font-bold ml-2 text-yellow-700">{req.review.rating} / 5</span>
                                  </div>
                                  <p className="text-sm italic text-gray-700 leading-relaxed">"{req.review.comment}"</p>
                                </div>
                              ) : (
                                <div className="bg-white p-4 rounded-xl border border-gray-100 text-center shadow-sm">
                                  <p className="text-sm text-gray-500 mb-3">You haven't left a review yet.</p>
                                  <button 
                                    onClick={() => setReviewForm({ ...reviewForm, requestId: req._id })}
                                    className="w-full py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold border border-indigo-100 hover:bg-indigo-100 transition"
                                  >
                                    Add Review
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Review Overlay/Modal */}
            {reviewForm.requestId && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">Optional Review</h3>
                  <p className="text-gray-500 text-center mb-8">Share feedback secretly with the exporter. You can skip this.</p>
                  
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
                      placeholder="Was the quality as expected? Any issues with shipping?"
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    ></textarea>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={() => setReviewForm({ requestId: null, rating: 5, comment: "" })}
                      className="flex-1 py-3 text-gray-400 font-bold hover:text-gray-600"
                    >
                      Skip
                    </button>
                    <button 
                      onClick={submitReview}
                      disabled={submittingReview}
                      className="flex-[2] bg-indigo-600 text-white py-3 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition"
                    >
                      {submittingReview ? "Sending..." : "Send Review"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ImporterSampleRequests;
