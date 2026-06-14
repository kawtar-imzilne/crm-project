import { useState } from "react";
import { useSettings } from "../context/SettingsContext";
import {
  HelpCircle, BookOpen, MessageCircle, Mail,
  ChevronRight, Search
} from "lucide-react";

const faqs = [
  { q: 'help.faq_create_lead_q', a: 'help.faq_create_lead_a' },
  { q: 'help.faq_objectives_q', a: 'help.faq_objectives_a' },
  { q: 'help.faq_notifications_q', a: 'help.faq_notifications_a' },
  { q: 'help.faq_permissions_q', a: 'help.faq_permissions_a' },
  { q: 'help.faq_export_q', a: 'help.faq_export_a' },
  { q: 'help.faq_archive_ticket_q', a: 'help.faq_archive_ticket_a' },
];

export default function HelpPage() {
  const { t } = useSettings();
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(null);

  const filteredFaqs = faqs.filter(faq =>
    t(faq.q).toLowerCase().includes(search.toLowerCase())
  );

  return (
   <div className="h-screen overflow-y-auto bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-slate-900 dark:to-slate-900 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-sm mb-4">
            <HelpCircle className="w-4 h-4" />
            <span>{t('help.badge')}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-3">{t('help.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">{t('help.subtitle')}</p>
        </div>

        {/* Barre de recherche */}
        <div className="relative max-w-xl mx-auto mb-12">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={t('help.search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        {/* Cartes des catégories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition">
            <BookOpen className="w-10 h-10 text-indigo-500 mb-3" />
            <h3 className="font-semibold text-slate-800 dark:text-white">{t('help.documentation')}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('help.documentation_desc')}</p>
            <button className="mt-4 text-sm text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1">{t('help.read_more')} <ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition">
            <MessageCircle className="w-10 h-10 text-indigo-500 mb-3" />
            <h3 className="font-semibold text-slate-800 dark:text-white">{t('help.support')}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('help.support_desc')}</p>
            <button className="mt-4 text-sm text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1">{t('help.chat')} <ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>

        {/* FAQ */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 mb-12">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-4">{t('help.faq_title')}</h2>
          <div className="space-y-3">
            {filteredFaqs.map((faq, idx) => (
              <div key={idx} className="border-b border-slate-100 dark:border-slate-700 last:border-0 pb-3 last:pb-0">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex justify-between items-center py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  {t(faq.q)}
                  <ChevronRight className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="pb-3 text-sm text-slate-500 dark:text-slate-400 pl-4">
                    {t(faq.a)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl p-6 text-center text-white">
          <h3 className="text-lg font-semibold">{t('help.no_answer_title')}</h3>
          <p className="text-indigo-100 text-sm mt-1">{t('help.no_answer_desc')}</p>
          <div className="flex flex-wrap justify-center gap-4 mt-5">
            <button className="px-5 py-2 bg-white text-indigo-700 rounded-lg font-medium text-sm flex items-center gap-2 hover:bg-indigo-50 transition">
              <Mail className="w-4 h-4" /> {t('help.send_email')}
            </button>
          </div>
        </div>

        {/* Version et liens utiles */}
        <div className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
          <p>{t('help.version')} 2.0.0</p>
        </div>
      </div>
    </div>
  );
}
