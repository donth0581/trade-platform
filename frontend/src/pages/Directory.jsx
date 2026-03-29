import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";
import { ASSET_URL } from "../utils/constants";
import { Building2, MapPin, Globe, Search, Package, ArrowRight, Users } from "lucide-react";
import { useLocation } from "react-router-dom";
import ReliabilityScore from "../components/suppliers/ReliabilityScore";

function Directory() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const location = useLocation();
  
  const userRole = localStorage.getItem("role");
  
  // Determine which role to fetch based on current path or user role
  const isSupplierView = location.pathname.includes("suppliers") || (userRole === "importer" && location.pathname.includes("directory"));
  const targetRole = isSupplierView ? "exporter" : "importer";
  const title = isSupplierView ? "Supplier Directory" : "Buyer Directory";

  const fetchDirectory = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/auth/directory/${targetRole}`);
      setPartners(res.data);
    } catch (error) {
      console.error("Error fetching directory:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDirectory();
  }, [targetRole]);

  const filteredPartners = partners.filter(p => 
    p.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.country?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <Users size={36} className="text-indigo-600" />
            {title}
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            {isSupplierView 
              ? "Discover and connect with verified global suppliers across all industries."
              : "Discover active buyers and manage your global business partnerships."
            }
          </p>
        </div>

        <div className="relative group max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder={`Search by company or country...`}
            className="w-full pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-gray-200 h-64 rounded-3xl"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPartners.length === 0 ? (
            <div className="col-span-full py-20 text-center">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                <Globe size={40} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No partners found</h3>
              <p className="text-gray-500">Try adjusting your search criteria.</p>
            </div>
          ) : (
            filteredPartners.map((partner) => (
              <div key={partner._id} className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-500 group">
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500 shadow-sm overflow-hidden">
                    {partner.profilePhoto ? (
                      <img src={`${ASSET_URL}${partner.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Building2 size={32} />
                    )}
                  </div>
                  {partner.verificationStatus === "verified" ? (
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50/50 px-3 py-1.5 rounded-full border border-blue-100/50">
                        Verified Partner
                      </span>
                      {partner.role === "exporter" && <ReliabilityScore supplierId={partner._id} />}
                    </div>
                  ) : (
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                      Unverified
                    </span>
                  )}
                </div>

                <h3 className="text-2xl font-black text-gray-900 mb-2 leading-tight group-hover:text-blue-600 transition-colors">{partner.companyName}</h3>
                
                <div className="flex items-center gap-2 text-gray-500 font-bold text-xs mb-6 uppercase tracking-wider">
                  <MapPin size={14} className="text-red-500" />
                  {partner.country}
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {partner.products && partner.products.length > 0 ? (
                    partner.products.slice(0, 3).map((prod, idx) => (
                      <span key={idx} className="bg-slate-50 text-slate-600 text-[10px] font-bold px-3 py-1 rounded-lg border border-slate-100">
                        {prod}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 text-[10px] font-bold italic">No products listed</span>
                  )}
                </div>

                <button className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-all duration-300 group/btn">
                  View Profile
                  <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

export default Directory;
