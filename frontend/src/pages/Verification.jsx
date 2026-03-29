import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { ShieldCheck, Upload, CheckCircle2, AlertCircle, FileText, MapPin, Building2, UserCircle, ArrowLeft, ArrowRight, BadgeCheck, Mail, Globe, Briefcase } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function Verification() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [userProfile, setUserProfile] = useState(null);
  
  const [documents, setDocuments] = useState({
    identityCard: "",
    importExportId: "",
    tradeLicense: "", // Optional
    businessRegistration: "",
    businessAddress: ""
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get("/auth/profile");
      setUserProfile(res.data);
      if (res.data.verificationStatus === "pending") {
        setSuccess(true);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      setError("Failed to load profile information.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setDocuments(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getUserIdFromToken = () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return null;
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload).id;
    } catch (e) {
      console.error("Error parsing token:", e);
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!documents.identityCard || !documents.importExportId || !documents.businessRegistration || !documents.businessAddress) {
      setError("Please fill out all required fields.");
      return;
    }
    setError("");
    setSubmitting(true);

    try {
      const userId = getUserIdFromToken();
      
      await API.post("/verification/submit", {
        userId,
        documents
      });

      localStorage.setItem("verificationStatus", "pending");
      setSuccess(true);
      // Refresh profile to reflect pending status
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-slate-500 font-bold">Loading verification status...</p>
        </div>
      </DashboardLayout>
    );
  }

  // Profile View for Verified Users
  if (userProfile?.verificationStatus === "verified") {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto pb-20">
          <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold text-sm transition-colors mb-6 group">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>

          <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col md:flex-row">
            {/* Left Sidebar - Status */}
            <div className="md:w-1/3 bg-slate-900 p-10 text-white flex flex-col items-center text-center">
               <div className="w-32 h-32 bg-blue-600 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-blue-500/20 relative">
                  <UserCircle size={64} />
                  <div className="absolute -bottom-2 -right-2 bg-green-500 w-10 h-10 rounded-full border-4 border-slate-900 flex items-center justify-center">
                    <BadgeCheck size={20} />
                  </div>
               </div>
               <h2 className="text-2xl font-black mb-1">{userProfile.companyName}</h2>
               <div className="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-500/30 mb-8">
                  Verified Professional
               </div>
               
               <div className="w-full space-y-4 text-left">
                  <div className="flex items-center gap-3 text-slate-400">
                    <Mail size={16} className="text-blue-400" />
                    <span className="text-xs font-medium truncate">{userProfile.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400">
                    <Globe size={16} className="text-blue-400" />
                    <span className="text-xs font-medium uppercase tracking-wider">{userProfile.country || "Global"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400">
                    <Briefcase size={16} className="text-blue-400" />
                    <span className="text-xs font-medium uppercase tracking-wider">{userProfile.role}</span>
                  </div>
               </div>
            </div>

            {/* Right Content - Document Details */}
            <div className="md:w-2/3 p-10 bg-white">
              <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
                <ShieldCheck size={24} className="text-blue-600" />
                Verified Business Credentials
              </h3>
              
              <div className="grid grid-cols-1 gap-6">
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Identity Verification</p>
                   <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                     <UserCircle size={16} className="text-slate-400" />
                     {userProfile.verificationDocuments?.identityCard || "Not Provided"}
                   </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Import Export ID</p>
                     <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                       <FileText size={16} className="text-slate-400" />
                       {userProfile.verificationDocuments?.importExportId || "Not Provided"}
                     </p>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Registration Name/ID</p>
                     <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                       <Building2 size={16} className="text-slate-400" />
                       {userProfile.verificationDocuments?.businessRegistration || "Not Provided"}
                     </p>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Physical Operating Address</p>
                   <p className="text-sm font-bold text-slate-700 flex items-center gap-3 leading-relaxed">
                     <MapPin size={24} className="text-slate-400 shrink-0" />
                     {userProfile.verificationDocuments?.businessAddress || "Not Provided"}
                   </p>
                </div>
                
                {userProfile.verificationDocuments?.tradeLicense && (
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Trade License</p>
                     <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                       <FileText size={16} className="text-slate-400" />
                       {userProfile.verificationDocuments.tradeLicense}
                     </p>
                  </div>
                )}
              </div>
              
              <div className="mt-10 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center gap-3">
                <CheckCircle2 size={20} className="text-blue-600 shrink-0" />
                <p className="text-xs font-medium text-blue-800">Your profile is fully verified. You have unlimited access to all platform features.</p>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (success) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
            <CheckCircle2 size={48} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Documents Submitted!</h1>
          <p className="text-slate-500 max-w-md mb-8">
            Your business verification is now <strong>Under Verification</strong>. Our team will review your profile within 24-48 hours.
          </p>
          <button 
            onClick={() => navigate("/dashboard")}
            className="py-3 px-8 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Go to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto pb-20">
        <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold text-sm transition-colors mb-6 group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>
        
        <div className="mb-10">
          <h1 className="text-4xl font-black text-slate-800 tracking-tight flex items-center gap-4">
            <ShieldCheck size={40} className="text-blue-600" />
            Business Verification
          </h1>
          <p className="text-slate-500 mt-2">
            Submit your official documents to unlock full trading features and gain the "Verified Pro" badge.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-center gap-3 rounded-xl">
              <AlertCircle size={20} />
              <p className="font-bold text-sm">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
                <UserCircle size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-4">Identity Verification</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase font-black tracking-widest text-slate-400 mb-2">Identity Card Number</label>
                  <input 
                    type="text"
                    name="identityCard"
                    value={documents.identityCard}
                    onChange={handleInputChange}
                    placeholder="Passport, SSN, or Gov ID"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700"
                  />
                </div>
              </div>
            </div>

            <div className="p-8 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center mb-6 text-purple-600">
                <FileText size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-4">Trade Credentials</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase font-black tracking-widest text-slate-400 mb-2">Import Export ID</label>
                  <input 
                    type="text"
                    name="importExportId"
                    value={documents.importExportId}
                    onChange={handleInputChange}
                    placeholder="Official IE Identification Number"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-black tracking-widest text-slate-400 mb-2">Trade License (Optional)</label>
                  <input 
                    type="text"
                    name="tradeLicense"
                    value={documents.tradeLicense}
                    onChange={handleInputChange}
                    placeholder="Enter if applicable"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700"
                  />
                </div>
              </div>
            </div>

            <div className="p-8 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mb-6 text-amber-600">
                <Building2 size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-4">Business Entity</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase font-black tracking-widest text-slate-400 mb-2">Registration Name/ID</label>
                  <input 
                    type="text"
                    name="businessRegistration"
                    value={documents.businessRegistration}
                    onChange={handleInputChange}
                    placeholder="Registered Company Name or ID"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700"
                  />
                </div>
              </div>
            </div>

            <div className="p-8 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 text-emerald-600">
                <MapPin size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-4">Operating Address</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase font-black tracking-widest text-slate-400 mb-2">Physical Business Address</label>
                  <textarea 
                    rows="2"
                    name="businessAddress"
                    value={documents.businessAddress}
                    onChange={handleInputChange}
                    placeholder="Full business office address"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-slate-700 resize-none"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="group relative flex items-center gap-3 py-4 px-12 bg-blue-600 text-white font-black uppercase tracking-widest text-sm rounded-2xl hover:bg-blue-700 transition-all duration-300 shadow-xl shadow-blue-500/30 disabled:opacity-50"
            >
              {submitting ? (
                <>Submitting...</>
              ) : (
                <>
                  Click to Verify
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default Verification;
