import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useSettings } from "../context/SettingsContext";
import {
  Mail, CheckCircle, ArrowRight, RefreshCw,
  LogIn, AlertCircle, Send
} from "lucide-react";

export default function VerifyEmailNotice() {
  const { t } = useSettings();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState("");

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    setError("");
    try {
      await api.post("/auth/resend-verification", { email });
      setResent(true);
    } catch (err) {
      setError(err.response?.data?.message || t('auth.verify_resend_error'));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl p-8 lg:p-10 text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/30">
            <Mail className="w-10 h-10 text-white" />
          </div>

          <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-blue-600 bg-clip-text text-transparent mb-3">
            {t('auth.verify_email_title')}
          </h1>

          <p className="text-slate-500 mb-2">
            {t('auth.verify_email_sent')}
          </p>
          {email ? (
            <p className="text-lg font-semibold text-slate-800 mb-6 bg-slate-50 rounded-xl py-2 px-4 inline-block">
              {email}
            </p>
          ) : (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-200 bg-white mb-6">
              <Mail className="w-5 h-5 text-slate-400" />
              <input
                type="email"
                placeholder={t('auth.forgot_password_email_placeholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 outline-none text-sm"
              />
            </div>
          )}

          {resent ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-3 mb-6">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span>{t('auth.verify_resend_success')}</span>
            </div>
          ) : null}

          {error ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3 mb-6">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="space-y-3">
            <Link
              to="/login"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              {t('auth.go_to_login_button')}
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={handleResend}
              disabled={resending}
              className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {resending ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                  {t('auth.resend_loading')}
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5" />
                  {t('auth.resend_email')}
                </>
              )}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-sm text-slate-500">
              {t('auth.email_not_received')}{" "}
              <button onClick={handleResend} className="text-blue-600 font-semibold hover:underline">
                {t('auth.send_again')}
              </button>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.3; }
        }
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>
    </div>
  );
}
