import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import StatCard from "../../components/dashboard/StatCard";
import DashboardNews from "../../components/dashboard/DashboardNews";
import { Briefcase, FileText, MessageSquare, Eye, ShieldAlert, ChevronRight, ShieldCheck, LayoutDashboard } from "lucide-react";
import { useNavigate } from "react-router-dom";

function ImporterDashboard() {
  const navigate = useNavigate();
  const verificationStatus = localStorage.getItem("verificationStatus") || "not_submitted";
  const [stats, setStats] = useState({
    activeRFQs: 0,
    supplierQuotes: 0,
    unreadMessages: 0,
    ongoingDeals: 0
  });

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
      {verificationStatus !== "verified" && (
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl shadow-xl shadow-blue-600/20 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <ShieldAlert size={120} />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5 text-center md:text-left">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30">
                <ShieldAlert size={28} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight">
                  {verificationStatus === "pending" ? "Under Verification" : "Unlock Full Potential!"}
                </h2>
                <p className="text-blue-100 font-medium opacity-90">
                  {verificationStatus === "pending" 
                    ? "Our team is currently reviewing your documents. This process usually takes 24-48 hours." 
                    : "Verify your business identity to access premium features and get verified badge."}
                </p>
              </div>
            </div>
            {verificationStatus === "pending" ? (
              <div className="py-3.5 px-8 bg-white/20 backdrop-blur-md border border-white/30 text-white font-black uppercase tracking-widest text-xs rounded-2xl flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-ping"></span>
                Under Verification
              </div>
            ) : (
              <button 
                onClick={() => navigate("/profile/verify")}
                className="flex items-center gap-2 py-3.5 px-8 bg-white text-blue-700 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-blue-50 transition-all shadow-lg active:scale-95 group/btn"
              >
                Verify My Account
                <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <LayoutDashboard size={36} className="text-indigo-600" />
            Dashboard Overview
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Monitor your active RFQs, quotes, and trade messages in real-time.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          label="Active RFQs" 
          value={stats.activeRFQs} 
          icon={Briefcase} 
          color="blue" 
          onClick={() => navigate("/importer/requirements")}
        />
        <StatCard 
          label="Supplier Quotes" 
          value={stats.supplierQuotes} 
          icon={FileText} 
          color="indigo" 
          onClick={() => navigate("/importer/quotes")}
        />
        <StatCard 
          label="Messages" 
          value={stats.unreadMessages} 
          icon={MessageSquare} 
          color="purple" 
          onClick={() => navigate("/importer/messages")}
        />
        <StatCard 
          label="Ongoing Deals" 
          value={stats.ongoingDeals} 
          icon={ShieldCheck} 
          color="emerald" 
          onClick={() => navigate("/importer/deals")}
        />
      </div>

      <div className="mb-8">
        <DashboardNews />
      </div>
    </DashboardLayout>
  );
}

export default ImporterDashboard;