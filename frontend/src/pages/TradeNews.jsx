import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";
import { Newspaper, Globe, TrendingUp, Clock, AlertCircle, Ship, Landmark, BarChart2, ExternalLink, RefreshCw } from "lucide-react";

const TradeNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tickerIndex, setTickerIndex] = useState(0);
  const userRole = localStorage.getItem("role") || "importer";
  const refreshInterval = useRef(null);
  const tickerInterval = useRef(null);

  useEffect(() => {
    fetchNews();
    
    // Auto-refresh news every 60 seconds
    refreshInterval.current = setInterval(() => {
      fetchNews(false); // background fetch
    }, 60000);

    // Ticker animation every 5 seconds
    tickerInterval.current = setInterval(() => {
      setTickerIndex((prev) => (news.length > 0 ? (prev + 1) % news.length : 0));
    }, 5000);

    return () => {
      clearInterval(refreshInterval.current);
      clearInterval(tickerInterval.current);
    };
  }, [news.length]);

  const fetchNews = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await API.get(`/analytics/trade-news?role=${userRole}`);
      setNews(res.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching trade news:", err);
      if (showLoading) setError("Failed to load news. Please try again later.");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'logistics': return <Ship size={18} />;
      case 'policy': return <Landmark size={18} />;
      case 'pricing': return <BarChart2 size={18} />;
      case 'trends': return <TrendingUp size={18} />;
      default: return <Globe size={18} />;
    }
  };

  return (
    <DashboardLayout>
      {/* Live Ticker Section */}
      <div className="mb-6 bg-[#0a1128] rounded-[2rem] p-1.5 flex items-center gap-4 border border-blue-500/20 shadow-2xl overflow-hidden">
        <div className="bg-blue-600 px-6 py-2 rounded-full flex items-center gap-2 shrink-0 animate-pulse">
          <TrendingUp size={14} className="text-white" />
          <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Trade Feed</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="whitespace-nowrap transition-all duration-1000 transform translate-y-0 opacity-100">
            {news.length > 0 ? (
              <p className="text-blue-100 font-bold text-xs truncate">
                <span className="text-blue-400 mr-2">[{news[tickerIndex]?.source}]</span>
                <span className="text-blue-200 mr-2">({news[tickerIndex]?.category})</span>
                {news[tickerIndex]?.title}
              </p>
            ) : (
              <p className="text-blue-400/50 text-xs font-bold animate-pulse italic">Synchronizing with global trade nodes...</p>
            )}
          </div>
        </div>
      </div>

      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <Newspaper size={36} className="text-indigo-600" />
            Trade Intelligence
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Stay informed with real-time global trade news and market insights.
          </p>
        </div>
        <button 
          onClick={() => fetchNews(true)}
          className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all shadow-sm"
          title="Refresh Data"
        >
          <RefreshCw size={24} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {loading && news.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-slate-50 h-64 rounded-[2rem] animate-pulse border border-slate-100"></div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 p-8 rounded-[2.5rem] border border-red-100 text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-black text-slate-800">{error}</h3>
          <button onClick={() => fetchNews(true)} className="mt-4 px-6 py-2 bg-red-500 text-white rounded-xl font-bold">Retry</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-10">
          {news.map((item, idx) => (
            <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden flex flex-col min-h-[350px]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-500"></div>
              
              <div className="flex items-center justify-between mb-6">
                <div className="flex flex-col gap-2">
                  <div className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 w-fit">
                    {getCategoryIcon(item.category)}
                    {item.category}
                  </div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Globe size={12} className="text-blue-400" />
                    {item.source}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 text-slate-400 text-[10px] font-bold">
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} />
                    {item.date}
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-black text-slate-800 mb-4 leading-tight group-hover:text-blue-600 transition-colors">
                {item.title}
              </h3>

              <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-1 line-clamp-3">
                {item.summary}
              </p>

              <div className="pt-6 border-t border-slate-50 flex items-center justify-between mt-auto">
                <button 
                  onClick={() => window.open(item.url, '_blank')}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95 group/btn"
                >
                  Read on {item.source}
                  <ExternalLink size={14} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </button>
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                  <TrendingUp size={16} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {news.length > 0 && (
        <div className="mt-10 text-center pb-20">
          <div className="inline-flex items-center gap-4 px-8 py-4 bg-slate-50 rounded-full text-slate-400 text-[10px] font-black uppercase tracking-widest border border-slate-100">
            <RefreshCw size={14} className="animate-spin text-blue-500" />
            <span>AI processing global nodes • Synchronized with 30+ Global News Channels</span>
          </div>
        </div>
      )}

      {!loading && news.length === 0 && (
        <div className="text-center py-20 bg-slate-50 rounded-[3rem] border border-dashed border-slate-200">
          <Globe size={48} className="text-slate-200 mx-auto mb-4" />
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No recent alerts found.</p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default TradeNews;
