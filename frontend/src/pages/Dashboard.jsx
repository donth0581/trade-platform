import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { ShieldCheck, ArrowRight, AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const role = localStorage.getItem("role");
  const verificationStatus = localStorage.getItem("verificationStatus") || "not_submitted";
  const [stats, setStats] = useState({
    activeRFQs: 0,
    supplierQuotes: 0,
    unreadMessages: 0,
    profileViews: 0
  });
  
  const dashboardTitle = role && role.toLowerCase() === "exporter" 
    ? "Exporter Dashboard" 
    : "Importer Dashboard";

  const fetchStats = async () => {
    try {
      const res = await API.get("/dashboard/stats");
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <DashboardLayout>
      {/* ... (verification alert section remains same) */}
      {verificationStatus !== "verified" && (
        <div className="mb-8 p-6 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-500/20 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
          
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
              {verificationStatus === "pending" ? (
                <Clock className="text-white animate-pulse" size={32} />
              ) : (
                <ShieldCheck className="text-white" size={32} />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold mb-1">
                {verificationStatus === "pending" ? "Under Verification" : "Verify Your Business Account"}
              </h3>
              <p className="text-blue-100 text-sm max-w-md">
                {verificationStatus === "pending" 
                  ? "Our team is currently reviewing your documents. This process usually takes 24-48 hours. We'll notify you once it's complete." 
                  : "Complete your business verification to unlock full access to RFQs, Quotes, and Deals. Gain trust with verified status."}
              </p>
            </div>
          </div>

          <div className="relative z-10 w-full md:w-auto">
            {verificationStatus !== "pending" && (
              <Link
                to="/profile/verify"
                className="flex items-center justify-center gap-2 py-3 px-8 bg-white text-blue-600 font-bold rounded-2xl hover:bg-blue-50 transition-all duration-300 shadow-lg shadow-black/10 group/btn"
              >
                Verify Account
                <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            )}
            {verificationStatus === "pending" && (
              <div className="py-3 px-8 bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold rounded-2xl flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-ping"></span>
                Under Verification
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
            {dashboardTitle}
          </h1>
          <p className="mt-1 text-slate-500">
            Review your latest activities and manage your trade pipeline.
          </p>
        </div>
        
        {verificationStatus === "verified" && (
          <div className="flex items-center gap-2 py-1.5 px-3 bg-green-50 text-green-700 rounded-full border border-green-100/50">
            <CheckCircle2 size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">Verified Account</span>
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
           <p className="text-slate-400 text-sm font-medium mb-1">{role === 'exporter' ? 'Market RFQs' : 'Active RFQs'}</p>
           <p className="text-2xl font-black text-slate-800 tracking-tight">{stats.activeRFQs}</p>
         </div>
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
           <p className="text-slate-400 text-sm font-medium mb-1">{role === 'exporter' ? 'Quotes Sent' : 'Supplier Quotes'}</p>
           <p className="text-2xl font-black text-slate-800 tracking-tight">{stats.supplierQuotes}</p>
         </div>
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
           <p className="text-slate-400 text-sm font-medium mb-1">Messages</p>
           <p className="text-2xl font-black text-slate-800 tracking-tight">{stats.unreadMessages}</p>
         </div>
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
           <p className="text-slate-400 text-sm font-medium mb-1">Profile Views</p>
           <p className="text-2xl font-black text-slate-800 tracking-tight">{stats.profileViews}</p>
         </div>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;