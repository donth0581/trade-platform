import { TrendingUp } from "lucide-react";

function StatCard({ label, value, icon: Icon, color = "blue", onClick }) {
  const colors = {
    blue: "text-blue-600 bg-blue-50",
    indigo: "text-indigo-600 bg-indigo-50",
    purple: "text-purple-600 bg-purple-50",
    emerald: "text-emerald-600 bg-emerald-50"
  };

  return (
    <div 
      onClick={onClick}
      className={`bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between group ${onClick ? 'cursor-pointer active:scale-95' : ''}`}
    >
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-3xl font-black text-gray-900 group-hover:scale-105 origin-left transition-transform">{value}</h3>
      </div>
      <div className={`p-4 rounded-2xl ${colors[color]} group-hover:rotate-12 transition-transform`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

export default StatCard;
