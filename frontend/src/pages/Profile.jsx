import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";
import { ASSET_URL } from "../utils/constants";
import { 
  User as UserIcon, 
  Camera, 
  Mail, 
  Globe, 
  Building2, 
  ShieldCheck, 
  Upload,
  Check,
  AlertCircle
} from "lucide-react";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [preview, setPreview] = useState(null);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/auth/profile");
      setUser(res.data);
      if (res.data.profilePhoto) {
        setPreview(`${ASSET_URL}${res.data.profilePhoto}`);
      }
    } catch (err) {
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File is too large (max 5MB)");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      handleUpload(file);
    }
  };

  const handleUpload = async (file) => {
    setUploading(true);
    setError("");
    setSuccess("");
    
    const formData = new FormData();
    formData.append("photo", file);

    try {
      const res = await API.patch("/auth/profile/photo", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setSuccess("Profile photo updated successfully!");
      setUser(prev => ({ ...prev, profilePhoto: res.data.profilePhoto }));
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
          <UserIcon size={36} className="text-indigo-600" />
          My Profile
        </h1>
        <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
          Manage your personal information and brand identity.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Photo Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col items-center text-center">
            <div className="relative group mb-6">
              <div className="w-48 h-48 rounded-[2.5rem] bg-slate-50 border-4 border-white shadow-xl overflow-hidden flex items-center justify-center relative">
                {preview ? (
                  <img src={preview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon size={80} className="text-slate-300" />
                )}
                
                {uploading && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                    <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              
              <label className="absolute -bottom-2 -right-2 w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center cursor-pointer shadow-lg hover:bg-indigo-700 transition-all hover:scale-110 active:scale-95 border-4 border-white">
                <Camera size={20} />
                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>

            <h2 className="text-2xl font-black text-slate-800 mb-1">{user.companyName}</h2>
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-lg mb-6">
              <ShieldCheck size={14} />
              {user.role}
            </div>

            {error && (
              <div className="w-full mb-4 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium flex items-center gap-2 border border-red-100 animate-in fade-in slide-in-from-top-2">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
            
            {success && (
              <div className="w-full mb-4 p-4 bg-emerald-50 text-emerald-600 rounded-2xl text-sm font-medium flex items-center gap-2 border border-emerald-100 animate-in fade-in slide-in-from-top-2">
                <Check size={18} />
                {success}
              </div>
            )}

            <p className="text-slate-400 text-xs leading-relaxed">
              Upload a clear photo or company logo. Max size 5MB. 
              Supports JPG, PNG and WebP.
            </p>
          </div>
        </div>

        {/* Right Column: Details Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/30 rounded-full blur-3xl -mr-32 -mt-32"></div>
            
            <h3 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
              <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
              Account Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InfoItem icon={Building2} label="Company Name" value={user.companyName} />
              <InfoItem icon={Mail} label="Email Address" value={user.email} />
              <InfoItem icon={Globe} label="Region / Country" value={user.country} />
              <InfoItem icon={ShieldCheck} label="Verification Status" value={user.verificationStatus} isStatus />
            </div>

            <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col md:flex-row gap-4">
               <button className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                  Edit Business Profile
               </button>
               <button className="flex-1 py-4 bg-indigo-50 text-indigo-600 rounded-2xl font-bold hover:bg-indigo-100 transition-all">
                  Security Settings
               </button>
            </div>
          </div>

          <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
               <ShieldCheck size={120} />
            </div>
            <div className="relative z-10 max-w-lg">
              <h4 className="text-xl font-black mb-2 tracking-tight">Level Up Your Business Visibility</h4>
              <p className="text-indigo-1  00 font-medium opacity-90 text-sm leading-relaxed mb-6">
                Verified profiles with photos receive 4x more inquiries from global partners. 
                Complete your profile and gain 'Preferred Partner' status.
              </p>
              <button className="px-6 py-3 bg-white text-indigo-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-50 transition-all">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function InfoItem({ icon: Icon, label, value, isStatus }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-slate-400 font-bold uppercase text-[10px] tracking-widest">
        <Icon size={14} className="text-indigo-400" />
        {label}
      </div>
      <div className={`text-lg font-bold text-slate-700 ${isStatus ? 'capitalize' : ''}`}>
        {isStatus && value === 'verified' && (
          <span className="inline-flex items-center gap-1.5 text-emerald-600">
            <Check size={18} /> Verified
          </span>
        )}
        {isStatus && value !== 'verified' ? value : (!isStatus ? value : '')}
      </div>
    </div>
  );
}

export default Profile;
