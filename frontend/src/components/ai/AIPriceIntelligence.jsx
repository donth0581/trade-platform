import React, { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, DollarSign, Activity, AlertCircle } from "lucide-react";
import API from "../../services/api";

function AIPriceIntelligence({ product }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!product) return;
    let isMounted = true;
    const fetchPriceData = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/ai/price-intelligence?product=${encodeURIComponent(product)}`);
        if (isMounted) setData(res.data);
      } catch (err) {
        if (isMounted) setError("Failed to load price intelligence.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchPriceData();
    return () => { isMounted = false; };
  }, [product]);

  if (loading) {
    return (
      <div className="flex bg-gray-50 border border-gray-100 rounded-lg p-3 w-full animate-pulse gap-3 items-center mt-3">
        <div className="w-8 h-8 bg-gray-200 rounded-full shrink-0"></div>
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-gray-200 rounded w-1/3"></div>
          <div className="h-2 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (error || !data) return null;

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-4 mt-3 w-full">
      <div className="flex items-center gap-2 mb-2">
        <Activity size={16} className="text-blue-600" />
        <h4 className="text-sm font-bold text-blue-900">AI Price Intelligence</h4>
        <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full tracking-wide uppercase">
          {data.confidenceScore}% Confidence
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-3">
        <div className="flex flex-col">
          <span className="text-gray-500 text-xs font-semibold mb-1">Global Range ({data.currency})</span>
          <div className="flex items-center font-black text-gray-800 text-lg">
            <DollarSign size={16} className="text-gray-400 mr-0.5" />
            {data.globalPriceRange.min} - {data.globalPriceRange.max}
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-gray-500 text-xs font-semibold mb-1">Market Trend</span>
          <div className="flex flex-wrap items-center gap-1.5 font-bold">
            {data.trend === "Upward" ? (
              <span className="flex items-center text-rose-600 bg-rose-50 px-2 py-1 rounded">
                <TrendingUp size={16} className="mr-1" /> Bullish
              </span>
            ) : (
              <span className="flex items-center text-teal-600 bg-teal-50 px-2 py-1 rounded">
                <TrendingDown size={16} className="mr-1" /> Stable
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 text-xs text-blue-800/80 bg-white/50 p-2.5 rounded-md border border-white flex gap-2 items-start">
        <AlertCircle size={14} className="mt-0.5 shrink-0 text-blue-500" />
        <p>{data.insights[0]}</p>
      </div>
    </div>
  );
}

export default AIPriceIntelligence;
