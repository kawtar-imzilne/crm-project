import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { useSettings } from "../context/SettingsContext";
import {
  Lock, Eye, EyeOff, CheckCircle, AlertCircle,
  ArrowRight, ArrowLeft, Shield, KeyRound
} from "lucide-react";

export default function ResetPasswordPage() {
  const { t } = useSettings();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setToken(searchParams.get("token") || "");
    setEmail(searchParams.get("email") || "");
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!token || !email) { setError(t('auth.reset_link_invalid')); return; }
    if (password.length < 8) { setError(t('auth.password_too_short')); return; }
    if (password !== passwordConfirm) { setError(t('auth.password_mismatch_error')); return; }

    setLoading(true);
    try {
      await api.post("/auth/reset-password", { email, token, password, password_confirmation: passwordConfirm });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err?.response?.data?.message || t('auth.reset_error'));
    } finally {
      setLoading(false);
    }
  };

  const strength = () => {
    const pwd = password;
    if (!pwd) return 0;
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    return s;
  };

  const strengthColor = () => {
    const s = strength();
    if (s === 0) return "bg-gray-200";
    if (s <= 2) return "bg-red-500";
    if (s === 3) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-lg">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-center">
            <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">{t('auth.reset_password_title')}</h1>
            <p className="text-blue-200 text-sm mt-1">{t('auth.reset_password_subtitle')}</p>
          </div>

          <div className="p-8">
            {success ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                </div>
                <h2 className="text-xl font-bold text-slate-800">{t('auth.reset_success_title')}</h2>
                <p className="text-slate-500 text-sm">{t('auth.reset_success_subtitle')}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {message && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-3">
                    <CheckCircle className="w-5 h-5" />
                    <span>{message}</span>
                  </div>
                )}

                {error && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
                    <AlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="relative group">
                  <div className={`transition-all duration-200 ${focusedField === "password" ? "scale-[1.02]" : ""}`}>
                    <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === "password" ? "text-blue-500" : "text-slate-400 group-hover:text-blue-400"}`} />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setFocusedField("password")}
                      onBlur={() => setFocusedField(null)}
                      placeholder={t('auth.new_password_placeholder')}
                      className="w-full pl-12 pr-12 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all duration-200"
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {password && (
                  <div className="space-y-1">
                    <div className="flex gap-1 h-1.5">
                      {[1,2,3,4].map(i => (
                        <div key={i} className={`flex-1 rounded-full transition-all ${i <= strength() ? strengthColor() : "bg-gray-200"}`} />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${
                      strength() <= 2 ? "text-red-500" : strength() === 3 ? "text-yellow-500" : "text-green-500"
                    }`}>
                      {strength() <= 2 ? t('auth.strength_weak') : strength() === 3 ? t('auth.strength_medium') : t('auth.strength_strong')}
                    </p>
                  </div>
                )}

                <div className="relative group">
                  <div className={`transition-all duration-200 ${focusedField === "confirm" ? "scale-[1.02]" : ""}`}>
                    <Shield className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === "confirm" ? "text-blue-500" : "text-slate-400 group-hover:text-blue-400"}`} />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={passwordConfirm}
                      onChange={(e) => setPasswordConfirm(e.target.value)}
                      onFocus={() => setFocusedField("confirm")}
                      onBlur={() => setFocusedField(null)}
                      placeholder={t('auth.confirm_password_placeholder')}
                      className="w-full pl-12 pr-12 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all duration-200"
                      required
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500">
                      {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      {t('auth.reset_loading')}
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-5 h-5" />
                      {t('auth.reset_button')}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center pt-4 border-t border-slate-100">
                  <Link to="/login" className="text-blue-600 font-semibold hover:underline text-sm">
                    ← {t('auth.back_to_login')}
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.3; } }
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>
    </div>
  );
}
