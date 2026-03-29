import { Link } from "react-router-dom";
import { MapPin, Package, Star, ChevronRight, Globe } from "lucide-react";

function SupplierCard({ company, country, products, rating }) {
  return (
    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden flex flex-col justify-between min-h-[320px]">
      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-500"></div>
      
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Globe size={12} />
            Verified Supplier
          </div>
        </div>

        <h2 className="text-xl font-bold text-slate-800 mb-4 leading-tight group-hover:text-indigo-600 transition-colors">
          {company}
        </h2>

        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <MapPin size={16} className="text-indigo-400" />
            <span className="font-medium">{country}</span>
          </div>
          <div className="flex items-start gap-2 text-slate-500 text-sm text-wrap">
            <Package size={16} className="text-indigo-400 mt-1 shrink-0" />
            <span className="font-medium line-clamp-2">{products}</span>
          </div>
          <div className="flex items-center gap-2 text-amber-500 text-sm font-bold">
            <Star size={16} fill="currentColor" />
            {rating} <span className="text-slate-400 font-medium ml-1">Rating</span>
          </div>
        </div>
      </div>

      <Link to="/supplier-profile">
        <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-indigo-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 group-hover:shadow-indigo-600/20">
          View Full Profile
          <ChevronRight size={18} />
        </button>
      </Link>
    </div>
  );
}

export default SupplierCard;