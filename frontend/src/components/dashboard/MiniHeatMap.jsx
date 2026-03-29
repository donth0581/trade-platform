import React from "react";
import { Link } from "react-router-dom";
import { Globe, ChevronRight, Zap } from "lucide-react";

const MiniHeatMap = () => {
  const userRole = localStorage.getItem("role") || "importer";

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group min-h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
           <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <Globe size={20} className="text-blue-600" />
            Market Activity
          </h3>
          <p className="text-xs text-slate-500 font-medium tracking-tight">AI-Powered Trade Heat Mapping</p>
        </div>
        <Link 
          to={userRole === "exporter" ? "/exporter/heatmap" : "/importer/heatmap"}
          className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm flex items-center gap-2 group/btn"
        >
          <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Explore</span>
          <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center relative">
        {/* Decorative Grid */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        <div className="relative mb-6">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center border border-slate-100 animate-pulse">
            <Globe size={40} className="text-slate-300" />
          </div>
          <div className="absolute -top-1 -right-1 bg-blue-600 w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-lg animate-bounce">
            <Zap size={12} fill="currentColor" />
          </div>
        </div>

        <h4 className="text-2xl font-black text-slate-800 mb-2 leading-none">Coming Soon</h4>
        <p className="text-slate-400 text-xs font-medium max-w-[200px] mb-8 leading-relaxed">
          We're preparing live trade flow nodes and global market density tracking.
        </p>

        <div className="flex gap-2">
          <div className="w-8 h-1 bg-blue-600 rounded-full"></div>
          <div className="w-8 h-1 bg-slate-100 rounded-full"></div>
          <div className="w-8 h-1 bg-slate-100 rounded-full"></div>
        </div>
      </div>
      
      <div className="mt-8 pt-8 border-t border-slate-50 flex items-center justify-between">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">In Development</span>
         </div>
         <span className="text-[10px] font-bold text-slate-300 italic">v2.0 Beta</span>
      </div>
    </div>
  );
};

export default MiniHeatMap;
