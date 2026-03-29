import { useEffect, useState } from "react";
import { Bell, User, ShieldCheck, Clock, AlertTriangle } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import API from "../../services/api";
import { ASSET_URL } from "../../utils/constants";

function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const verificationStatus = localStorage.getItem("verificationStatus") || "not_submitted";
  const [companyName, setCompanyName] = useState(localStorage.getItem("companyName") || "Company Name");
  const [profilePhoto, setProfilePhoto] = useState(localStorage.getItem("profilePhoto") || null);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const dashboardTitle = role && role.toLowerCase() === "admin"
    ? "Admin Panel"
    : role && role.toLowerCase() === "exporter" 
    ? "Exporter Dashboard" 
    : "Importer Dashboard";

  const fetchProfile = async () => {
    try {
      const res = await API.get("/auth/profile");
      if (res.data.companyName) {
        setCompanyName(res.data.companyName);
        localStorage.setItem("companyName", res.data.companyName);
      }
      if (res.data.profilePhoto) {
        setProfilePhoto(res.data.profilePhoto);
        localStorage.setItem("profilePhoto", res.data.profilePhoto);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get("/dashboard/stats");
      setUnreadCount(res.data.unreadMessages);
    } catch (error) {
      console.error("Error fetching stats in Navbar:", error);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = () => {
    if (role === "admin") {
      return (
        <div className="flex items-center gap-1.5 text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
          <ShieldCheck size={10} strokeWidth={3} />
          <span className="text-[9px] uppercase font-bold tracking-widest leading-none">System Admin</span>
        </div>
      );
    }

    switch (verificationStatus) {
      case "verified":
        return (
          <div className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            <ShieldCheck size={10} strokeWidth={3} />
            <span className="text-[9px] uppercase font-bold tracking-widest leading-none">Verified</span>
          </div>
        );
      case "pending":
        return (
          <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
            <Clock size={10} strokeWidth={3} />
            <span className="text-[9px] uppercase font-bold tracking-widest leading-none">Under Verification</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">
            <AlertTriangle size={10} strokeWidth={3} />
            <span className="text-[9px] uppercase font-bold tracking-widest leading-none">Unverified</span>
          </div>
        );
    }
  };

  return (
    <div className="w-full bg-white border-b border-gray-100 flex items-center justify-between px-10 h-20 shrink-0">
      <div className="font-extrabold text-2xl text-slate-800 tracking-tight">
        {dashboardTitle}
      </div>

      <div className="flex items-center gap-8">
        <button 
          onClick={() => navigate(role === "exporter" ? "/exporter/messages" : role === "admin" ? "/dashboard?tab=deals" : "/importer/messages")}
          className="relative p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all group"
        >
          <Bell size={22} />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 bg-orange-500 ring-4 ring-white w-4 h-4 flex items-center justify-center text-[10px] font-bold text-white rounded-full">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-4 pl-6 border-l border-gray-100">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-900 leading-none mb-1.5">{companyName}</p>
            {getStatusBadge()}
          </div>
          <button 
            onClick={() => navigate("/profile")}
            className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-100 hover:shadow-md transition-all group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-blue-50 opacity-0 group-hover:opacity-100 transition-opacity" />
            {profilePhoto ? (
              <img src={`${ASSET_URL}${profilePhoto}`} alt="Profile" className="w-full h-full object-cover relative z-10" />
            ) : (
              <User size={22} className="relative z-10" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Navbar;