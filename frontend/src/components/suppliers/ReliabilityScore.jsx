import React, { useState, useEffect } from "react";
import { ShieldCheck, Info, Award } from "lucide-react";
import API from "../../services/api";

function ReliabilityScore({ supplierId }) {
  const [scoreData, setScoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    if (!supplierId) return;
    const fetchScore = async () => {
      try {
        const res = await API.get(`/analytics/reliability-score/${supplierId}`);
        setScoreData(res.data);
      } catch (err) {
        console.error("Error fetching reliability score:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchScore();
  }, [supplierId]);

  if (loading) {
    return <div className="h-6 w-16 bg-slate-100 animate-pulse rounded-full"></div>;
  }

  if (!scoreData) return null;

  const getScoreColor = (score) => {
    if (score >= 95) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 90) return "text-blue-600 bg-blue-50 border-blue-100";
    if (score >= 80) return "text-indigo-600 bg-indigo-50 border-indigo-100";
    return "text-slate-600 bg-slate-50 border-slate-100";
  };

  return (
    <div className="relative inline-block group">
      <div 
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-tighter cursor-help transition-all duration-300 hover:scale-105 ${getScoreColor(scoreData.score)}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <Award size={12} className={scoreData.score >= 95 ? "animate-bounce" : ""} />
        Trust: {scoreData.score}%
      </div>

      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 p-4 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 animate-in fade-in zoom-in duration-200 pointer-events-none">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck size={16} className="text-blue-600" />
            <span className="font-bold text-slate-800 text-xs">AI Reliability Breakdown</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-400 font-bold uppercase tracking-widest">Shipment Success</span>
              <span className="text-slate-700 font-bold">{scoreData.breakdown.shipmentHistory}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-400 font-bold uppercase tracking-widest">Response Rate</span>
              <span className="text-slate-700 font-bold">{scoreData.breakdown.responseRate}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-400 font-bold uppercase tracking-widest">Order Success</span>
              <span className="text-slate-700 font-bold">{scoreData.breakdown.orderSuccess}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-400 font-bold uppercase tracking-widest">Client Reviews</span>
              <span className="text-slate-700 font-bold">{scoreData.breakdown.clientReviews}</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-50 text-[9px] text-slate-300 italic">
            Score calculated using AI based on historical trade data.
          </div>
        </div>
      )}
    </div>
  );
}

export default ReliabilityScore;
