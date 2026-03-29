import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { ASSET_URL } from "../../utils/constants";
import { FileText, MapPin, DollarSign, Calendar, CheckCircle2, XCircle, Clock, ChevronRight, User, Building2 } from "lucide-react";

function ImporterQuotes() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const res = await API.get("/quotes/for-me");
      setQuotes(res.data);
    } catch (error) {
      console.error("Error fetching quotes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  const acceptSupplier = async (quote) => {
    // Note: removed window.confirm for automated testing and cleaner UX
    try {
      const dealRes = await API.post("/deals", {
        requirementId: quote.requirementId._id,
        quoteId: quote._id
      });
      
      // Auto-initiate sample request right after deal creation
      await API.post("/sample-requests", {
        dealId: dealRes.data.deal._id,
        exporterId: quote.supplierId._id || quote.supplierId
      });
      
      alert("Supplier selected and sample requested! Check Sample Management.");
      fetchQuotes();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create deal & sample request");
    }
  };

  const rejectQuote = async (id) => {
    // Note: removed window.confirm for automated testing and cleaner UX
    try {
      await API.patch(`/quotes/${id}/status`, { status: "rejected" });
      alert("Quote rejected");
      fetchQuotes();
    } catch (error) {
      alert("Failed to reject quote");
    }
  };

  const pendingQuotes = quotes.filter(q => q.status === "pending");
  const historyQuotes = quotes.filter(q => q.status !== "pending");

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <FileText size={36} className="text-indigo-600" />
            Supplier Quotes
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Review and manage offers from qualified global suppliers and exporters.
          </p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium text-sm border border-indigo-100 flex items-center gap-2 shadow-sm">
          <FileText size={16} />
          Total Received: {quotes.length}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* New Quotes Section */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-yellow-400 rounded-full"></div>
              <h2 className="text-xl font-bold text-gray-800">New Quotes for Review</h2>
              <span className="ml-2 bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded text-xs font-bold">
                {pendingQuotes.length} PENDING
              </span>
            </div>
            
            <div className="grid gap-6">
              {pendingQuotes.length === 0 ? (
                <div className="bg-white p-10 text-center rounded-xl border border-dashed border-gray-200">
                  <Clock className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                  <p className="text-gray-500 italic">No new quotes waiting for review.</p>
                </div>
              ) : (
                pendingQuotes.map((quote) => (
                  <div key={quote._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition">
                    <div className="flex flex-col lg:flex-row gap-6">
                      <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                        {quote.supplierId?.profilePhoto ? (
                          <img src={`${ASSET_URL}${quote.supplierId.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Building2 size={32} className="text-slate-300" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded">RFQ # {quote.requirementId?._id.slice(-6)}</span>
                          {quote.requirementId?.status === "deleted" && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-red-100 bg-red-600 px-2 py-1 rounded animate-pulse">Post Deleted</span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{quote.requirementId?.product || "Product Information Missing"}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                            <div className="flex items-center gap-1">
                              <MapPin size={14} className="text-red-400" />
                              <span>Supplier from: <span className="font-semibold text-gray-700">{quote.supplierId?.country || "N/A"}</span></span>
                            </div>
                            <div className="flex items-center gap-1 font-medium text-gray-700">
                               Price: <span className="text-lg text-indigo-600 ml-1">{quote.price || "N/A"}</span>
                            </div>
                            {quote.shipmentDays && (
                              <div className="flex items-center gap-1 font-medium text-gray-700">
                                 Shipment: <span className="text-gray-900 ml-1">{quote.shipmentDays}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase text-gray-500">
                               Qty: {quote.requirementId?.quantity || "N/A"}
                            </div>
                            <div className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase text-gray-500">
                               Ship to: {quote.requirementId?.country || "N/A"}
                            </div>
                          </div>
                        {quote.message && (
                          <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-gray-200 text-gray-600 italic text-sm mb-4">
                            "{quote.message}"
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col sm:flex-row lg:flex-col lg:w-48 gap-3 justify-center">
                        <button 
                          onClick={() => acceptSupplier(quote)}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-sm"
                        >
                          <CheckCircle2 size={18} />
                          Accept Offer
                        </button>
                        <button 
                          onClick={() => rejectQuote(quote._id)}
                          className="flex-1 bg-white hover:bg-red-50 text-red-600 border border-red-100 px-6 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2"
                        >
                          <XCircle size={18} />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Quote History Section */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-1.5 bg-gray-300 rounded-full"></div>
              <h2 className="text-xl font-bold text-gray-600">Quote History</h2>
            </div>
            
            <div className="grid gap-4">
              {historyQuotes.length === 0 ? (
                <p className="text-center py-10 text-gray-400 italic">No historical quotes found.</p>
              ) : (
                historyQuotes.map((quote) => (
                  <div key={quote._id} className="bg-gray-50/50 rounded-xl border border-gray-100 p-5 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`p-2 rounded-full ${quote.status === 'accepted' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {quote.status === 'accepted' ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                        {quote.supplierId?.profilePhoto ? (
                          <img src={`${ASSET_URL}${quote.supplierId.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User size={18} className="text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">{quote.requirementId?.product}</h3>
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                           <span className="font-bold text-indigo-600">${quote.price}</span>
                           <span>•</span>
                           <span className="text-gray-700 font-medium">{quote.supplierId?.companyName}</span>
                        </div>
                        <div className="flex gap-2 mt-1">
                           <span className="text-[10px] text-gray-400 uppercase">Qty: {quote.requirementId?.quantity}</span>
                           <span className="text-[10px] text-gray-400 uppercase">Ship: {quote.requirementId?.country}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className={`text-xs font-bold uppercase tracking-widest ${quote.status === 'accepted' ? 'text-green-600' : 'text-red-500'}`}>
                          {quote.status === 'accepted' ? 'Accepted' : 'Rejected'}
                        </p>
                        <p className="text-[10px] text-gray-400 uppercase">{new Date(quote.createdAt).toLocaleDateString()}</p>
                      </div>
                      <ChevronRight size={20} className="text-gray-300" />
                    </div>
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

export default ImporterQuotes;
