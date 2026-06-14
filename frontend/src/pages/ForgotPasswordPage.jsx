import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useSettings } from "../context/SettingsContext";
import {
  Mail, ArrowRight, CheckCircle, AlertCircle,
  Lock, Shield, Send, ArrowLeft, KeyRound, Eye, EyeOff
} from "lucide-react";

export default function ForgotPasswordPage() {
  const { t } = useSettings();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [focusedField, setFocusedField] = useState(null);
  const [step, setStep] = useState("email");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [requestType, setRequestType] = useState(null);

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!email) { setError(t('auth.email_required')); return; }
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setRequestType(res.data.type);
      if (res.data.type === "code") {
        setStep("code");
        setMessage("Un code de vérification a été envoyé à votre adresse e-mail.");
      } else {
        setStep("sent");
        setMessage("Votre demande de réinitialisation a été envoyée à l'administrateur. Vous recevrez un e-mail dès que votre mot de passe aura été réinitialisé.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || t('auth.forgot_password_error'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetWithCode = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (code.length !== 6) { setError("Le code doit contenir 6 chiffres."); return; }
    if (password.length < 8) { setError(t('auth.password_too_short')); return; }
    if (password !== passwordConfirm) { setError(t('auth.password_mismatch_error')); return; }
    setLoading(true);
    try {
      await api.post("/auth/reset-password-with-code", {
        email, code, password, password_confirmation: passwordConfirm
      });
      setStep("success");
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

  const renderEmailStep = () => (
    <form onSubmit={handleSendEmail} className="space-y-5">
      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-3">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="relative group">
        <div className={`relative transition-all duration-200 ${focusedField === "email" ? "transform scale-[1.02]" : ""}`}>
          <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${focusedField === "email" ? "text-blue-500" : "text-slate-400 group-hover:text-blue-400"}`} />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setFocusedField("email")}
            onBlur={() => setFocusedField(null)}
            placeholder={t('auth.forgot_password_email_placeholder')}
            className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all duration-200"
            required
          />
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
            {t('auth.send_link_loading')}
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            {t('auth.send_link')}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-sm text-slate-500 mt-4">
        <Shield className="w-4 h-4 text-slate-400" />
        <span>{t('auth.privacy_note')}</span>
      </div>

      <div className="text-center pt-4 border-t border-slate-100">
        <Link to="/login" className="text-blue-600 font-semibold hover:underline text-sm">
          ← {t('auth.back_to_login')}
        </Link>
      </div>
    </form>
  );

  const renderCodeStep = () => (
    <form onSubmit={handleResetWithCode} className="space-y-5">
      <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-sm flex items-center gap-3">
        <Mail className="w-5 h-5 flex-shrink-0" />
        <span>Un code de vérification a été envoyé à <strong>{email}</strong></span>
      </div>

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
        <button onClick={() => setStep("email")} className="text-blue-600 font-semibold hover:underline text-sm bg-transparent border-none cursor-pointer">
          ← Modifier l'adresse e-mail
        </button>
      </div>
    </form>
  );

  const renderSentStep = () => (
    <div className="text-center space-y-6">
      <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto">
        <Send className="w-8 h-8 text-emerald-600" />
      </div>
      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
        {message}
      </div>
      <Link
        to="/login"
        className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
      >
        <ArrowLeft className="w-5 h-5" />
        {t('auth.back_to_login')}
      </Link>
    </div>
  );

  const renderSuccessStep = () => (
    <div className="text-center space-y-6">
      <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto">
        <CheckCircle className="w-8 h-8 text-emerald-600" />
      </div>
      <h2 className="text-xl font-bold text-slate-800">Mot de passe réinitialisé avec succès</h2>
      <p className="text-slate-500 text-sm">Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
      <Link
        to="/login"
        className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
      >
        <ArrowLeft className="w-5 h-5" />
        {t('auth.back_to_login')}
      </Link>
    </div>
  );

  const getTitle = () => {
    if (step === "code") return "Vérification du code";
    if (step === "sent") return "Demande envoyée";
    if (step === "success") return "Succès";
    return t('auth.forgot_password_title');
  };

  const getSubtitle = () => {
    if (step === "code") return "Entrez le code reçu par e-mail et votre nouveau mot de passe";
    if (step === "sent") return "Votre demande a été transmise à l'administrateur";
    if (step === "success") return "Vous pouvez vous connecter avec votre nouveau mot de passe";
    return t('auth.forgot_password_subtitle');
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
              {step === "code" ? (
                <KeyRound className="w-8 h-8 text-white" />
              ) : (
                <Lock className="w-8 h-8 text-white" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">{getTitle()}</h1>
            <p className="text-blue-200 text-sm mt-1">{getSubtitle()}</p>
          </div>

          <div className="p-8">
            {step === "email" && renderEmailStep()}
            {step === "code" && renderCodeStep()}
            {step === "sent" && renderSentStep()}
            {step === "success" && renderSuccessStep()}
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
