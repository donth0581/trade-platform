import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { Building2, Mail, Lock, ArrowRight, Loader } from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill out all fields.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await API.post("/auth/login", { email, password });
      const { token, user } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("companyName", user.companyName);
      localStorage.setItem("role", user.role);
      localStorage.setItem("isEmailVerified", user.isEmailVerified);
      localStorage.setItem("verificationStatus", user.verificationStatus);

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col lg:flex-row items-center justify-center py-12 px-4 sm:px-6 lg:px-8 gap-8 lg:gap-150">
      {/* Video Background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        src="/trade_bg.mp4"
      >
      </video>

      {/* Clear Dark Overlay for depth without blur */}
      <div className="absolute inset-0 bg-slate-500/10 z-10"></div>

      {/* Left Column: Logo */}
      <div className="relative z-20 flex flex-col items-center">
        <img
          src="/logo3ff.png"
          alt="Trade Global Logo"
          className="w-100 h-100 lg:w-100 lg:h-100 object-contain drop-shadow-2xl"
        />
      </div>

      {/* Right Column: Login Box */}
      <div className="w-full max-w-md relative z-20">
        <div className="bg-white/10 backdrop-blur-xl py-10 px-4 shadow-2xl sm:rounded-3xl sm:px-10 border border-white/20">
          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="p-3 bg-red-50/90 border-l-4 border-red-500 text-red-700 text-sm font-medium rounded animate-shake">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-white mb-1 drop-shadow-sm">Email address</label>
              <div className="relative rounded-xl shadow-sm group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  type="email"
                  required
                  className="block w-full pl-12 sm:text-sm border-white/20 rounded-xl py-3 border focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-200 bg-white/10 text-white placeholder-white/50 focus:bg-white/20"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-white mb-1 drop-shadow-sm">Password</label>
              <div className="relative rounded-xl shadow-sm group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  type="password"
                  required
                  className="block w-full pl-12 sm:text-sm border-white/20 rounded-xl py-3 border focus:ring-2 focus:ring-blue-500 outline-none transition-all duration-200 bg-white/10 text-white placeholder-white/50 focus:bg-white/20"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col items-end gap-1 text-sm">
              <Link to="/forgot-password" title="reset password" id="forgot-password-link" className="font-bold text-blue-400 hover:text-blue-300 transition-colors">
                Forgot password?
              </Link>
              <Link to="/register" className="font-bold text-blue-400 hover:text-blue-300 transition-colors">
                Register a new company
              </Link>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-300 items-center gap-2 transform active:scale-[0.98]"
              >
                {loading ? <Loader className="animate-spin" size={20} /> : <span>Sign in to Platform</span>}
                {!loading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-center">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Global Secure Trade Portal</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;