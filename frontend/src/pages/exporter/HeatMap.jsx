import React from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Globe, Clock, Box, Shield, Zap, Map } from "lucide-react";

function HeatMap() {
  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <Map size={36} className="text-indigo-600" />
            Trade Heat Map
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Development in progress: AI-driven global trade flow intelligence coming soon.
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        {/* Animated Background Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="relative">
          <div className="w-32 h-32 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center mb-8 mx-auto border border-slate-50 relative animate-pulse">
            <Globe size={64} className="text-blue-600" />
            <div className="absolute -top-2 -right-2 bg-amber-500 text-white p-2 rounded-xl shadow-lg animate-bounce">
              <Zap size={20} fill="currentColor" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-black text-slate-800 tracking-tightest mb-6">
            Global Heat Map <br />
            <span className="text-blue-600">Coming Soon</span>
          </h1>
          
          <p className="text-slate-500 max-w-lg mx-auto text-lg font-medium leading-relaxed mb-10">
            We are engineering a proprietary AI-driven market intelligence engine. 
            Soon, you'll be able to track live global trade flows and manufacturer density in real-time.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                <Shield size={20} />
              </div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Verified Data</p>
            </div>
            <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center gap-3">
              <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                <Box size={20} />
              </div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Live Supply Chain</p>
            </div>
            <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                <Clock size={20} />
              </div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">24/7 Monitoring</p>
            </div>
          </div>

          <div className="mt-12">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
              Development in Progress
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default HeatMap;
