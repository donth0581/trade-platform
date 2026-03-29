import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { Mail, Lock, ArrowRight, Loader, KeyRound } from "lucide-react";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await API.post("/auth/forgot-password", { email });
      setSuccess(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to request OTP");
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
    setError("");
    setLoading(true);
    try {
      await API.post("/auth/verify-reset-otp", { email, otp });
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      setError("Please fill out all fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await API.post("/auth/reset-password", { email, newPassword });
      alert("Password reset successful! Please login.");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Video Background (same as Login/Register) */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        src="/trade_bg.mp4"
      ></video>
      <div className="absolute inset-0 bg-slate-900/40 z-10"></div>

      <div className="w-full max-w-md relative z-20">
        <div className="bg-white/10 backdrop-blur-xl py-8 px-4 shadow-2xl sm:rounded-3xl sm:px-10 border border-white/20">
          <div className="flex flex-col items-center mb-6">
             <div className="bg-blue-600 p-3 rounded-full mb-4 shadow-lg">
                <KeyRound className="text-white" size={32} />
             </div>
             <h2 className="text-2xl font-bold text-white text-center">
                {step === 1 && "Forgot Password"}
                {step === 2 && "Verify OTP"}
                {step === 3 && "Set New Password"}
             </h2>
             <p className="text-white/70 text-sm mt-2 text-center">
                {step === 1 && "Enter your email to receive a password reset code."}
                {step === 2 && `An OTP has been sent to ${email}`}
                {step === 3 && "Please enter and confirm your new password."}
             </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border-l-4 border-red-500 text-white text-sm backdrop-blur-md">
              {error}
            </div>
          )}

          {step === 1 && (
            <form className="space-y-6" onSubmit={handleRequestOtp}>
              <div>
                <label className="block text-xs font-medium text-white mb-1">Email Address</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-2.5 border outline-none"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition items-center gap-2"
              >
                {loading ? <Loader className="animate-spin" size={18} /> : <span>Send Reset OTP</span>}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>
          )}

          {step === 2 && (
            <form className="space-y-6" onSubmit={handleVerifyOtp}>
              <div>
                <label className="block text-sm font-medium text-white text-center mb-4">Enter 6-Digit OTP</label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  className="block w-full text-center text-3xl tracking-[0.5em] border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-4 border outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                />
              </div>
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition items-center gap-2"
                >
                  {loading ? <Loader className="animate-spin" size={18} /> : <span>Verify OTP</span>}
                  {!loading && <ArrowRight size={18} />}
                </button>
                <button
                  type="button"
                  onClick={handleRequestOtp}
                  className="w-full text-center text-xs text-blue-400 hover:text-blue-300 font-bold"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form className="space-y-6" onSubmit={handleResetPassword}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-white mb-1">New Password</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      required
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-2.5 border outline-none"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-white mb-1">Confirm New Password</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      required
                      className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-9 sm:text-sm border-white/20 bg-white/10 text-white placeholder-white/50 rounded-md py-2.5 border outline-none"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition items-center gap-2"
              >
                {loading ? <Loader className="animate-spin" size={18} /> : <span>Reset Password</span>}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <Link to="/" className="text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
