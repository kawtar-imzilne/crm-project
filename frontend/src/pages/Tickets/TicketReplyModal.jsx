// src/pages/Tickets/TicketReplyModal.jsx
import { useState } from "react";
import { ticketService } from "../../services/ticketService";
import { Send, X, Mail, AlertCircle, Paperclip } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";

export default function TicketReplyModal({ ticket, onClose, onSuccess }) {
  const { t } = useSettings();
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async () => {
    if (!message.trim()) {
      setError(t('tickets.reply_required'));
      return;
    }

    setSending(true);
    setError("");

    try {
      await ticketService.replyToTicket(ticket.id, { message, attachments: files });
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || t('tickets.reply_error'));
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{t('tickets.reply_to_customer')}</h2>
                <p className="text-emerald-100 text-sm">{t('tickets.ticket')} #{ticket.ticket_number} - {ticket.client?.name}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/20 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 border border-blue-200 dark:border-blue-800/50">
            <p className="text-sm text-blue-800 dark:text-blue-200"><strong>{t('tickets.subject')}:</strong> {ticket.subject}</p>
            <p className="text-sm text-blue-800 dark:text-blue-200 mt-1"><strong>{t('common.client')}:</strong> {ticket.client?.contact_email}</p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">{t('tickets.reply_info')}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">{t('tickets.reply')} <span className="text-red-500">*</span></label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={8} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700/50 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 outline-none resize-none dark:bg-slate-800 dark:text-slate-200 dark:placeholder-slate-500"               placeholder={t('tickets.reply_placeholder')} autoFocus />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2 flex items-center gap-2"><Paperclip className="w-4 h-4" /> {t('tickets.attachments')}</label>
            <input type="file" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} className="w-full text-sm" />
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 rounded-xl p-3 flex items-center gap-2 text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t dark:border-slate-700/50">
            <button onClick={onClose} className="px-5 py-2.5 rounded-xl border-2 border-gray-300 dark:border-slate-700/50 text-gray-700 dark:text-slate-300 font-medium hover:bg-gray-50 dark:hover:bg-slate-700/30 transition">{t('common.cancel')}</button>
            <button onClick={handleSend} disabled={sending || !message.trim()} className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2">
              {sending ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Send className="w-4 h-4" />}
              {t('tickets.send_reply')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
