import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Newspaper, ChevronRight, Clock, Globe, TrendingUp, Ship, Landmark, BarChart2 } from "lucide-react";
import API from "../../services/api";

const DashboardNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const userRole = localStorage.getItem("role") || "importer";

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await API.get(`/analytics/trade-news?role=${userRole}`);
        setNews(res.data.slice(0, 4)); // Only show top 4 on dashboard
      } catch (err) {
        console.error("Error fetching dashboard news:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [userRole]);

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'logistics': return <Ship size={14} />;
      case 'policy': return <Landmark size={14} />;
      case 'pricing': return <BarChart2 size={14} />;
      case 'trends': return <TrendingUp size={14} />;
      default: return <Globe size={14} />;
    }
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <Newspaper size={20} className="text-blue-600" />
            Trade News
          </h3>
          <p className="text-xs text-slate-500 font-medium tracking-tight flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></div>
            Latest Global Market Updates
          </p>
        </div>
        <Link 
          to={userRole === "exporter" ? "/exporter/trade-news" : "/importer/trade-news"}
          className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm flex items-center gap-2 group/btn"
        >
          <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">View All</span>
          <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="flex-1 space-y-4">
        {loading ? (
          [1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-50 rounded-2xl animate-pulse border border-slate-100"></div>
          ))
        ) : news.length > 0 ? (
          news.map((item, idx) => (
            <div key={idx} className="group cursor-pointer p-4 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-slate-50/50 transition-all flex gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all">
                {getCategoryIcon(item.category)}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-800 truncate group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h4>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-blue-500/70 uppercase tracking-widest">{item.category}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">• {item.source}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold">
                    <Clock size={10} />
                    {item.date}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center py-10">
            <Globe size={40} className="text-slate-200 mb-4" />
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No news available</p>
          </div>
        )}
      </div>

      <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Feed Integration</span>
        <TrendingUp size={14} className="text-slate-300" />
      </div>
    </div>
  );
};

export default DashboardNews;
