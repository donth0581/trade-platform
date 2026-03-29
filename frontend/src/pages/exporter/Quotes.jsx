import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { ASSET_URL } from "../../utils/constants";
import { FileText, MapPin, DollarSign, Calendar, CheckCircle2, Clock, User } from "lucide-react";

function ExporterQuotes() {
  const [quotes, setQuotes] = useState([]);

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        console.log("Fetching my quotes...");
        const res = await API.get("/quotes/my-quotes");
        console.log("Exporter Quotes Data Received:", res.data);
        setQuotes(res.data);
        if (res.data.length === 0) {
          console.warn("No quotes found for this user in database via /my-quotes");
        }
      } catch (error) {
        console.error("Error fetching exporter quotes:", error);
        alert("Error fetching quotes: " + (error.response?.data?.message || error.message));
      }
    };
    fetchQuotes();
  }, []);

  const pendingQuotes = quotes.filter(q => q.status === "pending");
  const historyQuotes = quotes.filter(q => q.status !== "pending");


  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <FileText size={36} className="text-indigo-600" />
            Submit Quotes
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Track the status of your offers to buyers and monitor engagement.
          </p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium text-sm border border-indigo-100 shadow-sm flex items-center gap-2">
          Total Quotes: {quotes.length}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {pendingQuotes.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-xl border border-dashed border-gray-300">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900">No pending quotes</h3>
            <p className="mt-1 text-gray-500">Head to the RFQ Marketplace to find buyers.</p>
          </div>
        ) : pendingQuotes.map((quote) => (
          <div key={quote._id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition overflow-hidden flex flex-col">
            <div className={`h-1.5 w-full ${quote.status === 'accepted' ? 'bg-green-500' : 'bg-yellow-400'}`}></div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {quote.requirementId?.createdBy?.profilePhoto ? (
                      <img src={`${ASSET_URL}${quote.requirementId.createdBy.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <User size={24} className="text-slate-300" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">
                      {quote.requirementId?.product || "Unknown Product"}
                    </h2>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <MapPin size={14} />
                    <span>Target: {quote.requirementId?.country || "Unknown"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-500 mt-1 uppercase">
                    <span>Quantity Requested: {quote.requirementId?.quantity || "N/A"}</span>
                  </div>
                  {quote.shipmentDays && (
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 mt-1 uppercase">
                      <span>Est. Shipment: {quote.shipmentDays}</span>
                    </div>
                  )}
                </div>
                
                {quote.status === 'accepted' ? (
                  <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs px-2.5 py-1.5 rounded-full font-medium border border-green-200">
                    <CheckCircle2 size={14} /> Accepted / Deal Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-700 text-xs px-2.5 py-1.5 rounded-full font-medium border border-yellow-200">
                    <Clock size={14} /> Pending Review
                  </span>
                )}
              </div>
            </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-4 flex-1">
                <div className="flex items-center gap-2 text-2xl font-bold text-gray-900 mb-3">
                  <DollarSign size={24} className="text-gray-400" />
                  {quote.price}
                </div>
                
                {quote.message && (
                  <div className="text-gray-600 text-sm italic border-l-2 border-gray-300 pl-3">
                    "{quote.message}"
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-auto pt-4 border-t border-gray-50">
                <Calendar size={14} />
                <span>Submitted on {new Date(quote.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 mb-8 flex items-center gap-2">
        <div className="h-8 w-1.5 bg-gray-300 rounded-full"></div>
        <h2 className="text-xl font-bold text-gray-600">Quote History</h2>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {historyQuotes.length === 0 ? (
          <div className="col-span-full bg-gray-50 p-8 text-center rounded-xl border border-dashed border-gray-200">
            <p className="text-gray-500 italic">No historical quotes found.</p>
          </div>
        ) : historyQuotes.map((quote) => (
          <div key={quote._id} className="bg-gray-50/50 rounded-xl border border-gray-100 p-5 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white border border-slate-100 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                  {quote.requirementId?.createdBy?.profilePhoto ? (
                    <img src={`${ASSET_URL}${quote.requirementId.createdBy.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User size={18} className="text-slate-300" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{quote.requirementId?.product || "Unknown Product"}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                     <span className="font-bold text-indigo-600">${quote.price}</span>
                     <span>•</span>
                     <span>Qty: {quote.requirementId?.quantity}</span>
                  </div>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                quote.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
              }`}>
                {quote.status}
              </div>
            </div>
            <div className="flex justify-between items-center text-xs text-gray-400 border-t border-gray-100 pt-3">
              <span>Target: {quote.requirementId?.country}</span>
              <span>{new Date(quote.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

    </DashboardLayout>
  );
}

export default ExporterQuotes;
