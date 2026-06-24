// src/pages/Tickets/TicketDetails.jsx
import { useEffect, useMemo, useState } from "react";
import { ticketService } from "../../services/ticketService";
import {
  Ticket, User, Calendar, Clock, Flag, Tag, Building2,
  X, Send, MessageCircle, CheckCircle, AlertCircle,
  Mail, Phone, Eye, History, Paperclip, FileText, ShieldAlert,
  Download
} from "lucide-react";
import { useSettings } from "../../context/SettingsContext";

const tabs = [
  { id: 'details', icon: Eye },
  { id: 'activity', icon: History },
  { id: 'notes', icon: MessageCircle },
  { id: 'attachments', icon: Paperclip },
];

export default function TicketDetail({ ticket, onClose, onUpdate, onReply }) {
  const { t, formatDate } = useSettings();
  const [tab, setTab] = useState('details');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [noteFiles, setNoteFiles] = useState([]);
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);
  const [detail, setDetail] = useState(ticket);
  const [timeline, setTimeline] = useState({ messages: [], histories: [], attachments: [] });

  const statusConfig = {
    open: { bg: "bg-amber-100 dark:bg-amber-900/40", text: "text-amber-700 dark:text-amber-300" },
    in_progress: { bg: "bg-blue-100 dark:bg-blue-900/40", text: "text-blue-700 dark:text-blue-300" },
    waiting_for_customer: { bg: "bg-purple-100 dark:bg-purple-900/40", text: "text-purple-700 dark:text-purple-300" },
    resolved: { bg: "bg-emerald-100 dark:bg-emerald-900/40", text: "text-emerald-700 dark:text-emerald-300" },
    closed: { bg: "bg-gray-100 dark:bg-gray-800/40", text: "text-gray-600 dark:text-gray-400" }
  };

  const priorityConfig = {
    low: { bg: "bg-slate-100 dark:bg-slate-800/40", text: "text-slate-600 dark:text-slate-400", icon: "🟢" },
    medium: { bg: "bg-amber-100 dark:bg-amber-900/40", text: "text-amber-700 dark:text-amber-300", icon: "🟡" },
    high: { bg: "bg-orange-100 dark:bg-orange-900/40", text: "text-orange-700 dark:text-orange-300", icon: "🟠" },
    urgent: { bg: "bg-red-100 dark:bg-red-900/40", text: "text-red-700 dark:text-red-300", icon: "🔴" }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    ticketService.getTimeline(ticket.id)
      .then((res) => {
        if (!active) return;
        setTimeline(res.data || { messages: [], histories: [], attachments: [] });
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));

    ticketService.getTicket(ticket.id)
      .then((res) => active && setDetail(res.data))
      .catch(() => {});

    return () => { active = false; };
  }, [ticket.id]);

  const mergedActivity = useMemo(() => {
    const messages = (timeline.messages || []).map((item) => ({
      id: `message-${item.id}`,
      kind: item.is_internal ? 'note' : item.direction === 'inbound' ? 'customer' : 'reply',
      title: item.is_internal ? t('tickets.internal_note') : item.direction === 'inbound' ? t('tickets.customer_reply') : t('tickets.agent_reply'),
      text: item.message,
      created_at: item.created_at,
      sender: item.sender_name || item.sender?.name || 'System',
      email_status: item.email_status,
    }));

    const histories = (timeline.histories || []).map((item) => ({
      id: `history-${item.id}`,
      kind: 'history',
      title: item.title,
      text: item.description || '',
      created_at: item.created_at,
      sender: item.actor?.name || 'System',
    }));

    return [...messages, ...histories].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [timeline]);

  const handleUpdateTicket = async () => {
    setSaving(true);
    try {
      await ticketService.updateTicket(ticket.id, { status, priority });
      const res = await ticketService.getTicket(ticket.id);
      setDetail(res.data);
      onUpdate?.();
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const response = await ticketService.exportPdf(ticket.id);
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ticket.ticket_number}-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setSaving(true);
    try {
      await ticketService.addInternalNote(ticket.id, { message: newNote, attachments: noteFiles });
      setNewNote('');
      setNoteFiles([]);
      const [ticketRes, timelineRes] = await Promise.all([
        ticketService.getTicket(ticket.id),
        ticketService.getTimeline(ticket.id),
      ]);
      setDetail(ticketRes.data);
      setTimeline(timelineRes.data || { messages: [], histories: [], attachments: [] });
      onUpdate?.();
    } finally {
      setSaving(false);
    }
  };

  const statusStyle = statusConfig[status] || statusConfig.open;
  const priorityStyle = priorityConfig[priority] || priorityConfig.medium;

  const attachments = timeline.attachments || [];
  const client = detail.client || ticket.client;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-2xl">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{detail.subject}</h2>
                  <div className="flex items-center gap-2 text-blue-100 text-sm mt-1 flex-wrap">
                    <span className="font-mono">{detail.ticket_number}</span>
                    <span>•</span>
                    <span>{t('tickets.created')} {formatDate(detail.created_at)}</span>
                    {detail.source && <><span>•</span><span>{t('common.source')}: {detail.source_label || detail.source}</span></>}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportPdf}
                disabled={exportingPdf}
                className="px-3 py-2 rounded-lg bg-white/20 hover:bg-white/30 transition text-white text-sm font-medium flex items-center gap-2 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {exportingPdf ? t('common.generating') : t('tickets.export_pdf')}
              </button>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/20 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="rounded-xl border dark:border-slate-700/50 p-4">
              <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 mb-2"><Flag className="w-4 h-4" /><span className="text-xs uppercase">{t('common.status')}</span></div>
              <span className={`inline-flex px-3 py-1 rounded-lg text-sm font-medium ${statusStyle.bg} ${statusStyle.text}`}>{t('status.' + status)}</span>
            </div>
            <div className="rounded-xl border dark:border-slate-700/50 p-4">
              <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 mb-2"><AlertCircle className="w-4 h-4" /><span className="text-xs uppercase">{t('common.priority')}</span></div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>{priorityStyle.icon} {t('priority.' + priority)}</span>
            </div>
            <div className="rounded-xl border dark:border-slate-700/50 p-4">
              <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 mb-2"><Tag className="w-4 h-4" /><span className="text-xs uppercase">{t('common.category')}</span></div>
              <span className="text-sm font-medium text-gray-700 dark:text-slate-300">{detail.category_label || detail.category || t('common.general')}</span>
            </div>
            <div className="rounded-xl border dark:border-slate-700/50 p-4">
              <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 mb-2"><Clock className="w-4 h-4" /><span className="text-xs uppercase">{t('tickets.due')}</span></div>
              <span className={`text-sm font-medium ${detail.is_overdue ? 'text-red-600' : 'text-gray-700 dark:text-slate-300'}`}>{detail.due_at ? formatDate(detail.due_at) : t('tickets.no_due_date')}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6 border-b dark:border-slate-700/50">
            {tabs.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.id} onClick={() => setTab(item.id)} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 ${tab === item.id ? 'border-blue-600 text-blue-700 dark:text-blue-400' : 'border-transparent text-gray-500 dark:text-slate-400'}`}>
                  <Icon className="w-4 h-4" />
                  {t('tickets.' + item.id)}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 space-y-6">
              {tab === 'details' && (
                <>
                  {client && (
                    <div className="rounded-xl border dark:border-slate-700/50 p-4">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2"><Building2 className="w-4 h-4 text-blue-500" />{t('common.client')}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm dark:text-slate-300">
                        <div className="flex items-center gap-2"><User className="w-4 h-4 text-gray-400 dark:text-slate-500" /> {client.name}</div>
                        <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gray-400 dark:text-slate-500" /> {client.contact_email}</div>
                        <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400 dark:text-slate-500" /> {client.contact_phone || '-'}</div>
                      </div>
                    </div>
                  )}

                  {detail.description && (
                    <div className="rounded-xl border dark:border-slate-700/50 p-4">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-2">{t('tickets.description')}</h3>
                      <p className="text-gray-600 dark:text-slate-300 whitespace-pre-wrap">{detail.description}</p>
                    </div>
                  )}

                  <div className="rounded-xl border dark:border-slate-700/50 p-4">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">{t('tickets.manage')}</h3>
                        <p className="text-xs text-gray-500 dark:text-slate-400">{t('tickets.manage_desc')}</p>
                      </div>
                      <button onClick={handleUpdateTicket} disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{saving ? t('common.saving') : t('common.save')}</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{t('common.status')}</label>
                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 rounded-lg border focus:border-blue-400 outline-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50">
                          <option value="open">{t('status.open')}</option>
                          <option value="in_progress">{t('status.in_progress')}</option>
                          <option value="waiting_for_customer">{t('status.waiting_for_customer')}</option>
                          <option value="resolved">{t('status.resolved')}</option>
                          <option value="closed">{t('status.closed')}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{t('common.priority')}</label>
                        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full px-3 py-2 rounded-lg border focus:border-blue-400 outline-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50">
                          <option value="low">{t('priority.low')}</option>
                          <option value="medium">{t('priority.medium')}</option>
                          <option value="high">{t('priority.high')}</option>
                          <option value="urgent">{t('priority.urgent')}</option>
                        </select>
                      </div>
                    </div>
                    {status !== 'resolved' && status !== 'closed' && (
                      <div className="mt-4 pt-4 border-t dark:border-slate-700/50">
                        <button onClick={() => onReply && onReply()} className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-emerald-700 transition">
                          <Send className="w-4 h-4" /> {t('tickets.reply_by_email')}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}

              {tab === 'activity' && (
                <div className="rounded-xl border dark:border-slate-700/50 overflow-hidden">
                  <div className="bg-gray-50 dark:bg-slate-800/50 px-4 py-3 border-b dark:border-slate-700/50 flex items-center gap-2">
                    <History className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                    <h3 className="font-semibold text-gray-800 dark:text-white">{t('tickets.timeline')}</h3>
                  </div>
                  <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto">
                    {loading ? (
                      <p className="text-center text-gray-500 dark:text-slate-400 py-8">{t('common.loading')}</p>
                    ) : mergedActivity.length === 0 ? (
                      <p className="text-center text-gray-500 dark:text-slate-400 py-8">{t('tickets.no_activity')}</p>
                    ) : mergedActivity.map((item) => (
                      <div key={item.id} className="flex gap-3 p-3 bg-gray-50 dark:bg-slate-800/30 rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center text-white text-xs font-bold">{item.sender?.charAt?.(0) || 'S'}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-semibold text-gray-700 dark:text-slate-300">{item.title} • {item.sender}</span>
                            <span className="text-xs text-gray-400 dark:text-slate-500">{formatDate(item.created_at)}</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-slate-300 whitespace-pre-wrap">{item.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'notes' && (
                <div className="rounded-xl border dark:border-slate-700/50 overflow-hidden">
                  <div className="bg-gray-50 dark:bg-slate-800/50 px-4 py-3 border-b dark:border-slate-700/50 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                    <h3 className="font-semibold text-gray-800 dark:text-white">{t('tickets.internal_notes')}</h3>
                  </div>
                  <div className="p-4 space-y-4">
                    {(timeline.messages || []).filter((m) => m.is_internal).length === 0 ? (
                      <p className="text-center text-gray-500 dark:text-slate-400 py-4">{t('tickets.no_internal_notes')}</p>
                    ) : (
                      (timeline.messages || []).filter((m) => m.is_internal).map((msg) => (
                        <div key={msg.id} className="border dark:border-slate-700/50 rounded-lg p-3 bg-slate-50 dark:bg-slate-800/30">
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400 mb-2">
                            <span>{msg.sender_name || msg.sender?.name || 'Team'}</span>
                            <span>{formatDate(msg.created_at)}</span>
                          </div>
                          <p className="text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap">{msg.message}</p>
                        </div>
                      ))
                    )}

                    <div className="border-t dark:border-slate-700/50 pt-4">
                      <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder={t('tickets.add_note_placeholder')} rows={4} className="w-full px-3 py-2 rounded-lg border focus:border-blue-400 outline-none resize-none dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700/50" />
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <input type="file" multiple onChange={(e) => setNoteFiles(Array.from(e.target.files || []))} className="text-sm dark:text-slate-300" />
                        <button onClick={handleAddNote} disabled={saving || !newNote.trim()} className="px-4 py-2 bg-gray-700 dark:bg-slate-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">{t('tickets.add_note')}</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'attachments' && (
                <div className="rounded-xl border dark:border-slate-700/50 overflow-hidden">
                  <div className="bg-gray-50 dark:bg-slate-800/50 px-4 py-3 border-b dark:border-slate-700/50 flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                    <h3 className="font-semibold text-gray-800 dark:text-white">{t('tickets.attachments')}</h3>
                  </div>
                  <div className="p-4 space-y-4">
                    {attachments.length === 0 ? (
                      <p className="text-center text-gray-500 dark:text-slate-400 py-4">{t('tickets.no_attachments')}</p>
                    ) : attachments.map((file) => (
                      <div key={file.id} className="flex items-center justify-between rounded-lg border dark:border-slate-700/50 p-3">
                        <div>
                          <div className="font-medium text-sm text-gray-800 dark:text-slate-200">{file.original_name}</div>
                          <div className="text-xs text-gray-500 dark:text-slate-400">{file.mime_type || t('common.file')} • {Math.round((file.size || 0) / 1024)} KB</div>
                        </div>
                        <a href={`/storage/${file.path}`} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">{t('common.open')}</a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border dark:border-slate-700/50 p-4">
                <h3 className="font-semibold text-gray-800 dark:text-white mb-3">{t('tickets.information')}</h3>
                <div className="space-y-3 text-sm dark:text-slate-300">
                  <div className="flex justify-between gap-3"><span className="text-gray-500 dark:text-slate-400">{t('common.status')}</span><span>{t('status.' + status)}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-gray-500 dark:text-slate-400">{t('common.priority')}</span><span>{t('priority.' + priority)}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-gray-500 dark:text-slate-400">{t('common.category')}</span><span>{detail.category_label || detail.category || '-'}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-gray-500 dark:text-slate-400">{t('common.source')}</span><span>{detail.source_label || detail.source || '-'}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-gray-500 dark:text-slate-400">{t('tickets.due_date')}</span><span>{detail.due_at ? formatDate(detail.due_at) : '-'}</span></div>
                </div>
              </div>

              <div className="rounded-xl border dark:border-slate-700/50 p-4 bg-blue-50/60 dark:bg-blue-900/20">
                <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2 flex items-center gap-2"><ShieldAlert className="w-4 h-4" />{t('tickets.permissions')}</h3>
                <p className="text-sm text-blue-900/80 dark:text-blue-300/80">{t('tickets.permissions_desc')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 dark:bg-slate-800/80 border-t dark:border-slate-700/50 px-6 py-3 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border-2 border-gray-300 dark:border-slate-700/50 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 font-medium hover:bg-gray-50 dark:hover:bg-slate-700/30">{t('common.close')}</button>
        </div>
      </div>
    </div>
  );
}
