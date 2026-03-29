import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { Building2, Mail, Lock, User, Globe, ArrowRight, Loader, Phone } from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("importer");
  const [country, setCountry] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!company || !email || !password || !confirmPassword || !country || !phoneNumber) {
      setError("Please fill out all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await API.post("/auth/register-request", {
        companyName: company,
        email,
        password,
        role,
        country,
        phoneNumber
      });
      setIsOtpSent(true);
      alert("OTP sent to your email!");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) {
      setError("Please enter OTP.");
      return;
    }
    setLoading(true);
    try {
      await API.post("/auth/verify-otp", { email, otp });
      alert("Registration successful! Please login.");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col lg:flex-row items-center justify-center py-12 px-4 sm:px-6 lg:px-8 gap-8 lg:gap-150 overflow-hidden">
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

      {/* Right Column: Register Box */}
      <div className="w-full max-w-md relative z-20">
        <div className="bg-white/10 backdrop-blur-xl py-8 px-4 shadow-2xl sm:rounded-3xl sm:px-10 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4 text-center">
            {isOtpSent ? "Verify Your Email" : "Create an Account"}
          </h2>
          {!isOtpSent ? (
            <form className="space-y-3.5" onSubmit={handleRegister}>
              {error && (
                <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white drop-shadow-sm mb-1">Role</label>
                  <select
                    className="block w-full pl-2 pr-10 py-1.5 text-base border-white/20 bg-white/10 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border backdrop-blur-sm [&>option]:bg-slate-800 [&>option]:text-white"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="importer">Importer</option>
                    <option value="exporter">Exporter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white drop-shadow-sm mb-1">Country</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      required
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-1.5 border outline-none"
                      placeholder="e.g. India"
                      value={country}
                      onChange={(e) => setCountry(e.target.value.replace(/[^a-zA-Z\s]/g, ""))}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white drop-shadow-sm mb-1">Company Name</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-1.5 border outline-none"
                    placeholder="Acme Corp"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white drop-shadow-sm mb-1">Email</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-1.5 border outline-none"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white drop-shadow-sm mb-1">Phone</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      required
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-1.5 border outline-none"
                      placeholder="+1 (555) 000-0000"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9+\-()\s]/g, ""))}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white drop-shadow-sm mb-1">Password</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-1.5 border outline-none"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white drop-shadow-sm mb-1">Confirm</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-1.5 border outline-none"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 text-sm mb-4">
                <Link to="/" className="font-bold text-blue-400 hover:text-blue-300 transition-colors drop-shadow-sm">
                  Already have an account? Sign in
                </Link>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition items-center gap-2"
                >
                  {loading ? <Loader className="animate-spin" size={18} /> : <span>Send OTP</span>}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-5" onSubmit={handleVerifyOtp}>
              {error && (
                <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-white drop-shadow-sm text-center mb-2">Enter OTP</label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  className="block w-full text-center text-2xl tracking-[1em] border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-4 border outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition items-center gap-2"
              >
                {loading ? <Loader className="animate-spin" size={18} /> : <span>Verify and Register</span>}
                {!loading && <ArrowRight size={18} />}
              </button>
              <div className="flex justify-between items-center px-1">
                <button
                  type="button"
                  onClick={handleRegister}
                  className="text-xs text-blue-400 hover:text-blue-300 font-bold"
                >
                  Resend OTP
                </button>
                <button
                  type="button"
                  onClick={() => setIsOtpSent(false)}
                  className="text-xs text-blue-400 hover:text-blue-300 font-bold"
                >
                  Back to Registration
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Register;