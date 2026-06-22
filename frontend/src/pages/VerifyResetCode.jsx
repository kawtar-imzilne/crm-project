import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { useSettings } from "../context/SettingsContext";
import {
  Mail, ArrowRight, CheckCircle, AlertCircle,
  Lock, Shield, KeyRound, Eye, EyeOff, ArrowLeft
} from "lucide-react";

export default function VerifyResetCode() {
  const { t } = useSettings();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = searchParams.get("email") || "";
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (code.length !== 6) { setError("Le code doit contenir 6 chiffres."); return; }
    if (password.length < 8) { setError(t('auth.password_too_short')); return; }
    if (password !== passwordConfirm) { setError(t('auth.password_mismatch_error')); return; }
    setLoading(true);
    try {
      await api.post("/auth/reset-password-with-code", {
        email, code, password, password_confirmation: passwordConfirm
      });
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

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-green-600 px-8 py-6 text-center">
            <CheckCircle className="w-12 h-12 text-white mx-auto mb-2" />
            <h1 className="text-2xl font-bold text-white">Mot de passe réinitialisé</h1>
          </div>
          <div className="p-8 text-center space-y-4">
            <p className="text-slate-600">Vous allez être redirigé vers la page de connexion.</p>
            <Link to="/login" className="inline-block py-3 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold">
              <ArrowLeft className="w-4 h-4 inline mr-2" />Se connecter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-4">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-center">
            <KeyRound className="w-10 h-10 text-white mx-auto mb-2" />
            <h1 className="text-2xl font-bold text-white">Vérification du code</h1>
            <p className="text-blue-200 text-sm mt-1">Entrez le code reçu par email</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {email && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-sm flex items-center gap-3">
                <Mail className="w-5 h-5 flex-shrink-0" />
                <span>Code envoyé à <strong>{email}</strong></span>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            <div className="relative group">
              <div className={`transition-all duration-200 ${focusedField === "code" ? "scale-[1.02]" : ""}`}>
                <KeyRound className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === "code" ? "text-blue-500" : "text-slate-400 group-hover:text-blue-400"}`} />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onFocus={() => setFocusedField("code")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Code de vérification à 6 chiffres"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all duration-200 text-center text-2xl tracking-[8px]"
                  maxLength={6}
                  required
                />
              </div>
            </div>

            <div className="relative group">
              <div className={`transition-all duration-200 ${focusedField === "password" ? "scale-[1.02]" : ""}`}>
                <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === "password" ? "text-blue-500" : "text-slate-400 group-hover:text-blue-400"}`} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Nouveau mot de passe"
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
                  placeholder="Confirmer le mot de passe"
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
                  Réinitialisation...
                </>
              ) : (
                <>
                  <KeyRound className="w-5 h-5" />
                  Réinitialiser mon mot de passe
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center pt-4 border-t border-slate-100">
              <Link to="/forgot-password" className="text-blue-600 font-semibold hover:underline text-sm">
                ← Modifier l'adresse e-mail
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
