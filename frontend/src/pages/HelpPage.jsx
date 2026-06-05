import { useState } from "react";
import {
  HelpCircle, BookOpen, Video, FileText, MessageCircle, Mail,
  ChevronRight, Search, ExternalLink, CheckCircle, AlertCircle
} from "lucide-react";

const faqs = [
  {
    question: "Comment créer un nouveau ticket ?",
    answer: "Allez dans Tickets > Nouveau ticket. Remplissez les informations client et le problème. Le ticket sera assigné automatiquement."
  },
  {
    question: "Comment envoyer une solution au client ?",
    answer: "Ouvrez le ticket, cliquez sur 'Répondre au client', écrivez la solution et validez. Un email sera envoyé automatiquement."
  },
  {
    question: "Comment générer une facture ?",
    answer: "Dans Abonnements, sélectionnez un abonnement, cliquez sur 'Générer une facture'. La facture sera disponible en PDF."
  },
  {
    question: "Comment ajouter un nouveau client ?",
    answer: "Allez dans Clients > Nouveau client. Remplissez les coordonnées (nom, email, téléphone)."
  }
];

const tutorials = [
  { title: "Gérer les leads", icon: BookOpen, link: "#", duration: "5 min" },
  { title: "Utiliser le pipeline Kanban", icon: Video, link: "#", duration: "8 min" },
  { title: "Configurer les notifications", icon: FileText, link: "#", duration: "3 min" }
];

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(null);

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(search.toLowerCase())
  );

  return (
   <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-slate-50 to-indigo-50/30 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm mb-4">
            <HelpCircle className="w-4 h-4" />
            <span>Centre d'aide</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-3">Comment pouvons-nous vous aider ?</h1>
          <p className="text-slate-500 max-w-md mx-auto">Trouvez des réponses, des tutoriels et du support</p>
        </div>

        {/* Barre de recherche */}
        <div className="relative max-w-xl mx-auto mb-12">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher une aide..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
          />
        </div>

        {/* Cartes des catégories */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition">
            <BookOpen className="w-10 h-10 text-indigo-500 mb-3" />
            <h3 className="font-semibold text-slate-800">Documentation</h3>
            <p className="text-sm text-slate-500 mt-1">Guides complets et manuels d'utilisation</p>
            <button className="mt-4 text-sm text-indigo-600 font-medium flex items-center gap-1">Lire <ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition">
            <Video className="w-10 h-10 text-indigo-500 mb-3" />
            <h3 className="font-semibold text-slate-800">Tutoriels vidéo</h3>
            <p className="text-sm text-slate-500 mt-1">Regardez nos démos pas à pas</p>
            <button className="mt-4 text-sm text-indigo-600 font-medium flex items-center gap-1">Regarder <ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition">
            <MessageCircle className="w-10 h-10 text-indigo-500 mb-3" />
            <h3 className="font-semibold text-slate-800">Support</h3>
            <p className="text-sm text-slate-500 mt-1">Contacter notre équipe</p>
            <button className="mt-4 text-sm text-indigo-600 font-medium flex items-center gap-1">Chat en direct <ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>

        {/* FAQ */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-12">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Foire aux questions (FAQ)</h2>
          <div className="space-y-3">
            {filteredFaqs.map((faq, idx) => (
              <div key={idx} className="border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex justify-between items-center py-2 text-left font-medium text-slate-700 hover:text-indigo-600"
                >
                  {faq.question}
                  <ChevronRight className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="pb-3 text-sm text-slate-500 pl-4">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl p-6 text-center text-white">
          <h3 className="text-lg font-semibold">Vous n'avez pas trouvé votre réponse ?</h3>
          <p className="text-indigo-100 text-sm mt-1">Notre équipe est là pour vous aider</p>
          <div className="flex flex-wrap justify-center gap-4 mt-5">
            <button className="px-5 py-2 bg-white text-indigo-700 rounded-lg font-medium text-sm flex items-center gap-2 hover:bg-indigo-50 transition">
              <Mail className="w-4 h-4" /> Envoyer un email
            </button>
            <button className="px-5 py-2 bg-white/20 border border-white/30 rounded-lg font-medium text-sm flex items-center gap-2 hover:bg-white/30 transition">
              <MessageCircle className="w-4 h-4" /> Chat en direct
            </button>
          </div>
        </div>

        {/* Version et liens utiles */}
        <div className="mt-8 text-center text-xs text-slate-400">
          <p>Version 2.0.0 • <a href="#" className="hover:text-indigo-600">Conditions d'utilisation</a> • <a href="#" className="hover:text-indigo-600">Confidentialité</a></p>
        </div>
      </div>
    </div>
  );
}