import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2 } from "lucide-react";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col justify-center items-center p-6">
      {/* Video Background */}
      <video 
        autoPlay 
        muted 
        loop 
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="/Media/LoginBg.mp4" type="video/mp4" />
      </video>

      {/* Overlay */}
      <div className="absolute inset-0 bg-slate-900/40 z-10 backdrop-blur-[1px]"></div>

      <div className="relative z-20 text-center max-w-2xl px-4">
        <div className="flex flex-col items-center text-white gap-4 mb-8">
          <img 
            src="/logo3ff.png" 
            alt="Trade Global Logo" 
            className="w-24 h-24 object-contain drop-shadow-2xl" 
          />
          <h1 className="text-6xl md:text-7xl font-black tracking-tighter drop-shadow-lg uppercase">
            Trade Global
          </h1>
        </div>
        
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 drop-shadow-md leading-tight">
          Global B2B Marketplace & Secure Trade Platform
        </h2>
        
        <p className="text-lg md:text-xl text-slate-100 mb-10 font-medium">
          Connect with verified buyers and suppliers worldwide. 
          Manage quotes, samples, and shipments in one secure portal.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => navigate("/")}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-2xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 group"
          >
            Access Dashboard
            <ArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={() => navigate("/register")}
            className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-2xl font-bold transition-all transform hover:scale-105 active:scale-95"
          >
            Register Company
          </button>
        </div>
      </div>

      <div className="absolute bottom-8 left-0 right-0 z-20 text-center">
        <p className="text-white/40 text-[10px] uppercase font-bold tracking-[0.3em]">
          Secure Infrastructure • Real-time Tracking • Global Logistics
        </p>
      </div>
    </div>
  );
}

export default Home;