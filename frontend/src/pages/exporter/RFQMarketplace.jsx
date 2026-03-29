import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { Search, MapPin, Package, Calendar, DollarSign, MessageSquare, Send, Globe } from "lucide-react";
import AIPriceIntelligence from "../../components/ai/AIPriceIntelligence";

function RFQMarketplace() {
  const [requirements, setRequirements] = useState([]);
  const [filter, setFilter] = useState({ country: "", product: "" });
  const [quotingReqId, setQuotingReqId] = useState(null);
  const [quoteForm, setQuoteForm] = useState({ price: "", message: "", shipmentDays: "" });
  const [submitting, setSubmitting] = useState(false);

  const [myQuotes, setMyQuotes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reqsRes, quotesRes] = await Promise.all([
          API.get("/requirements"),
          API.get("/quotes/my-quotes")
        ]);
        setRequirements(reqsRes.data);
        setMyQuotes(quotesRes.data);
      } catch (error) {
        console.log("Error loading data:", error);
      }
    };
    fetchData();
  }, []);

  const hasAlreadyQuoted = (reqId) => {
    return myQuotes.some(q => q.requirementId?._id === reqId || q.requirementId === reqId);
  };

  const openQuoteModal = (reqId) => {
    setQuotingReqId(reqId);
    setQuoteForm({ price: "", message: "", shipmentDays: "" });
  };

  const closeQuoteModal = () => {
    setQuotingReqId(null);
  };

  const submitQuote = async (e) => {
    e.preventDefault();
    if (!quoteForm.price) return;
    setSubmitting(true);

    try {
      await API.post("/quotes", { 
        requirementId: quotingReqId, 
        price: quoteForm.price, 
        message: quoteForm.message,
        shipmentDays: quoteForm.shipmentDays
      });
      alert("Quote submitted successfully");
      closeQuoteModal();
    } catch (error) {
      console.log("Quote error:", error);
      alert("Failed to submit quote");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReqs = requirements.filter(req => {
    const matchCountry = filter.country ? req.country.toLowerCase().includes(filter.country.toLowerCase()) : true;
    const matchProduct = filter.product ? req.product.toLowerCase().includes(filter.product.toLowerCase()) : true;
    return matchCountry && matchProduct;
  });

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <Globe size={36} className="text-indigo-600" />
            Global RFQ Marketplace
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Discover and bid on active sourcing requirements from global importers.
          </p>
        </div>
      </div>
      
      <div className="bg-white p-4 shadow-sm border border-gray-100 rounded-xl mb-8 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full md:w-1/2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input 
            placeholder="Search by Product Name..." 
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            onChange={(e) => setFilter({...filter, product: e.target.value})}
          />
        </div>
        <div className="relative w-full md:w-1/2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MapPin className="h-5 w-5 text-gray-400" />
          </div>
          <input 
            placeholder="Filter by Destination Country..." 
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
            onChange={(e) => setFilter({...filter, country: e.target.value})}
          />
        </div>
      </div>

      <div className="grid gap-6">
        {filteredReqs.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-dashed border-gray-300">
            <Search className="mx-auto h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900">No matching RFQs</h3>
            <p className="mt-1 text-gray-500">Try adjusting your filters or check back later.</p>
          </div>
        ) : (
          filteredReqs.map((req) => (
            <div key={req._id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition overflow-hidden flex flex-col md:flex-row">
              <div className="w-full md:w-2 bg-orange-500 h-2 md:h-auto"></div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="text-xl font-bold text-gray-900">{req.product}</h2>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium border uppercase tracking-wide ${
                      hasAlreadyQuoted(req._id) 
                        ? "bg-green-50 text-green-700 border-green-100" 
                        : "bg-orange-50 text-orange-700 border-orange-100"
                    }`}>
                      {hasAlreadyQuoted(req._id) ? "Quote Submitted" : "Looking for Suppliers"}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4 mt-4">
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                      <Package size={16} className="text-blue-500" />
                      <span className="font-medium text-gray-800">{req.quantity}</span> needed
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
                  
                  <AIPriceIntelligence product={req.product} />
                </div>
                
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar size={14} />
                    <span>Posted {new Date(req.createdAt).toLocaleDateString()}</span>
                  </div>
                  {hasAlreadyQuoted(req._id) ? (
                    <div className="flex items-center gap-2 text-green-600 font-bold text-sm bg-green-50 px-4 py-2 rounded-lg border border-green-100">
                       Success! Quote Sent
                    </div>
                  ) : (
                    <button
                      onClick={() => openQuoteModal(req._id)}
                      className="inline-flex items-center gap-2 bg-orange-500 text-white px-5 py-2 rounded-lg hover:bg-orange-600 font-medium transition shadow-sm"
                    >
                      Submit Quote <Send size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {quotingReqId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-lg text-gray-900">Submit Your Quote</h3>
              <button onClick={closeQuoteModal} className="text-gray-400 hover:text-gray-600 transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <form onSubmit={submitQuote} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Proposed Price & Terms</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    required
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border outline-none"
                    placeholder="e.g. $3.20 USD / piece (FOB)"
                    value={quoteForm.price}
                    onChange={(e) => setQuoteForm({...quoteForm, price: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Shipment Days</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                     <Calendar className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    required
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border outline-none"
                    placeholder="e.g. 15-20 Days"
                    value={quoteForm.shipmentDays}
                    onChange={(e) => setQuoteForm({...quoteForm, shipmentDays: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message to Buyer (Optional)</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute top-2 left-0 pl-3 pointer-events-none">
                    <MessageSquare className="h-5 w-5 text-gray-400" />
                  </div>
                  <textarea
                    rows={3}
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border outline-none"
                    placeholder="Briefly introduce your company and product quality..."
                    value={quoteForm.message}
                    onChange={(e) => setQuoteForm({...quoteForm, message: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeQuoteModal}
                  className="w-1/2 bg-white border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 focus:outline-none transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition shadow-sm"
                >
                  {submitting ? "Submitting..." : "Send Quote"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default RFQMarketplace;
